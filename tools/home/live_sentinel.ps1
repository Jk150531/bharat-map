# live_sentinel.ps1 -- 线上哨兵：每 30 分钟自检「7 条首包短链 + 3 个 Pages 页面 + 版本号是否最新」
# 用法: powershell -NoProfile -File D:\Tools\bharat\live_sentinel.ps1 [-Urls 路径] [-Quiet] [-LogDir 路径] [-OutDir 路径] [-AlertDir 路径] [-NoPages] [-ExpectBuild vNNN]
# 判据: 短链 GET 200/206 且字节>0（HEAD 一律 404）；页面 http=200 且 body 长度>20000；页面内 __BUILD=vNNN 与 version.json build 必须等于期望版（bus 指针 bharat_live_build，-ExpectBuild 可覆盖）
# 出口: 0 全绿 / 3 有 bad 或 stale（写告警卡）/ 2 环境错
# 落盘: D:\DoubaoBus\live\bharat_live_status.md|json（每轮覆盖）+ D:\DoubaoBus\alert\bharat_live_<ts>.md（只在坏时）
# 坑: Pages 偶发 503，每页换 cb 重试 3 次，全败才判 bad；子探针不能带 -Quiet，否则读不到 LINKS 行（曾误判 links_bad=99）；
#     只看 Content-Length 分不出版本（v394 index 196,246B / v395 196,854B 都 >20000），必须读 body 抓 __BUILD；
#     不发 Accept-Encoding，让 Pages 回 identity 明文本，避免拿到 gzip 二进制解析出 0 个 __BUILD
param(
  [string]$Urls='D:\Tools\bharat\link_probe_urls.json',
  [switch]$Quiet,
  [string]$LogDir='D:\Tools\bharat\watch',
  [string]$OutDir='D:\DoubaoBus\live',
  [string]$AlertDir='D:\DoubaoBus\alert',
  [switch]$NoPages,
  [string]$ExpectBuild='',
  [string]$VersionsFile='D:\DoubaoBus\current_versions.json'
)
$ErrorActionPreference='Stop'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$nl="`r`n"
$ts=Get-Date
$stamp=$ts.ToString('yyyy-MM-dd HH:mm:ss')
if(-not (Test-Path -LiteralPath $LogDir)){ New-Item -ItemType Directory -Force -Path $LogDir | Out-Null }
if(-not (Test-Path -LiteralPath $OutDir)){ New-Item -ItemType Directory -Force -Path $OutDir | Out-Null }
$log=Join-Path $LogDir 'live_sentinel.log'
function W($m){ Add-Content -LiteralPath $log -Value ((Get-Date).ToString('yyyy-MM-ddTHH:mm:ss')+' '+$m) -Encoding UTF8; if(-not $Quiet){ $m } }

# 1) 短链段：调用 link_probe.ps1（同一份判据）
$linksOk=0; $linksBad=0; $rows=''
$probe=[IO.Path]::GetFullPath((Join-Path $LogDir '..\link_probe.ps1'))
if(Test-Path -LiteralPath $probe){
  $out = & powershell -NoProfile -ExecutionPolicy Bypass -File $probe -NoDone -Urls $Urls -LogDir $LogDir 2>&1
  $line=''
  foreach($l in $out){ $t=[string]$l; if($t -match '^LINKS '){ $line=$t } }
  if($line -match 'ok=(\d+) bad=(\d+)'){ $linksOk=[int]$Matches[1]; $linksBad=[int]$Matches[2] } else { $linksBad=99 }
  $rows = ($line -replace '^LINKS\s+\S+\s+src=\S+\s+total=\d+\s+ok=\d+\s+bad=\d+\s+first_bad=\S*\s*','')
}else{ W ('SENTINEL ENV-ERR missing '+$probe); $linksBad=99 }

# 2) 期望版本：bus 指针 bharat_live_build（如 v395）-> 395
$expNum=''; $expSrc='-ExpectBuild'
if($ExpectBuild){ if($ExpectBuild -match '(\d+)'){ $expNum=$Matches[1] } }
elseif(Test-Path -LiteralPath $VersionsFile){
  try{
    $vj=Get-Content -LiteralPath $VersionsFile -Raw -Encoding UTF8 | ConvertFrom-Json
    $eb=[string]$vj.bharat_live_build
    if($eb -match '(\d+)'){ $expNum=$Matches[1]; $expSrc='bus:bharat_live_build' }
  }catch{ }
}
if(-not $expNum){ $expSrc='none' }

# 3) 页面段：200 + body>20000 + __BUILD 与期望版一致
$pages=@(
  @{k='index';u='https://jk150531.github.io/bharat-map/'},
  @{k='fast';u='https://jk150531.github.io/bharat-map/fast.html'},
  @{k='selfcheck';u='https://jk150531.github.io/bharat-map/selfcheck.html'}
)
$pgRows=@(); $pgBad=0; $stale=0; $buildSeen=@()
if(-not $NoPages){
  foreach($p in $pages){
    $code=0; $len=0; $good=$false; $body=''; $found=''
    for($r=1;$r -le 3;$r++){
      try{
        $sep='?'; if($p.u.Contains('?')){ $sep='&' }
        $u=$p.u + $sep + 'cb=' + [int][double]::Parse((Get-Date -UFormat %s)) + $r
        $req=[Net.HttpWebRequest]::Create($u); $req.Method='GET'; $req.Timeout=25000; $req.ReadWriteTimeout=25000
        $req.UserAgent='bharat-sentinel/1.0'
        $resp=$req.GetResponse(); $code=[int]$resp.StatusCode
        $sr=New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8); $body=$sr.ReadToEnd(); $sr.Close(); $resp.Close()
        $len=$body.Length
        if($code -eq 200 -and $len -gt 20000){ $good=$true; break }
      }catch{ $code=0; $len=0; $body='' }
      Start-Sleep -Milliseconds 800
    }
    if($good){
      if($body -match '__BUILD\s*=\s*.{0,3}?v(\d+)'){ $found=$Matches[1] }
      if($found){ $buildSeen += ($p.k+'=v'+$found) } else { $buildSeen += ($p.k+'=n/a') }
      $tag=$p.k+'=200/'+$len+'B'
      if($found){
        $tag += '/v'+$found
        if($expNum -and $found -ne $expNum){ $tag += '(STALE)'; $stale++ }
      }
      $pgRows += $tag
    }else{ $pgRows += ($p.k+'=BAD '+$code+'/'+$len+'B'); $pgBad++ }
  }
}
# 4) version.json 版本一致（独立一次请求，不分页重试 3 次）
$vjRow='version.json=n/a'
if(-not $NoPages){
  $vok=$false
  for($r=1;$r -le 3;$r++){
    try{
      $u='https://jk150531.github.io/bharat-map/version.json?cb='+[int][double]::Parse((Get-Date -UFormat %s))+$r
      $req=[Net.HttpWebRequest]::Create($u); $req.Method='GET'; $req.Timeout=15000; $req.ReadWriteTimeout=15000; $req.UserAgent='bharat-sentinel/1.0'
      $resp=$req.GetResponse(); $sr=New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8); $vb=$sr.ReadToEnd(); $sr.Close(); $resp.Close(); $vok=$true; break
    }catch{ Start-Sleep -Milliseconds 800 }
  }
  if($vok){
    $vnum=''
    if($vb -match '"build"\s*:\s*"[^"]*?(\d+)"'){ $vnum=$Matches[1] }
    if($vnum){
      $vjRow='version.json=v'+$vnum
      if($expNum -and $vnum -ne $expNum){ $vjRow += '(STALE)'; $stale++ }
    }else{ $vjRow='version.json=PARSE-FAIL'; $stale++ }
  }else{ $vjRow='version.json=UNREACHABLE'; $pgBad++ }
}
# 4b) 缓存层段：sw.js 必须 200 且 >=3000B，CACHE 版本必须 == 期望版
#     首击常吃 503（body 91B，有字节但不是脚本）；$swlen 是字符数不是字节（v395 sw.js 3732B=2918 字符），门槛取 2000 字符，再抓 CACHE
$swRow='sw.js=skipped'; $swBad=0
if(-not $NoPages){
  $swok=$false; $swlen=0; $swb=''
  for($r=1;$r -le 3;$r++){
    try{
      $u='https://jk150531.github.io/bharat-map/sw.js?cb='+[int][double]::Parse((Get-Date -UFormat %s))+$r
      $req=[Net.HttpWebRequest]::Create($u); $req.Method='GET'; $req.Timeout=15000; $req.ReadWriteTimeout=15000; $req.UserAgent='bharat-sentinel/1.0'
      $resp=$req.GetResponse(); $sr=New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8); $swb=$sr.ReadToEnd(); $sr.Close(); $resp.Close()
      $swlen=$swb.Length
      if($swlen -ge 2000){ $swok=$true; break }
    }catch{ $swlen=0; $swb='' }
    Start-Sleep -Milliseconds 800
  }
  if($swok){
    $cache=''
    if($swb -match 'bharat-v(\d+)-1'){ $cache=$Matches[1] }
    if($cache){
      $swRow='sw.js='+$swlen+'B/CACHE=v'+$cache+'-1'
      if($expNum -and $cache -ne $expNum){ $swRow += '(STALE)'; $stale++ }
    }else{ $swRow='sw.js='+$swlen+'B/CACHE=n/a' }
  }else{ $swRow='sw.js=BAD('+$swlen+'B)'; $swBad++ }
}
$bad=$linksBad+$pgBad+$swBad
$verdict='OK'
if($bad -gt 0){ $verdict='BAD' } elseif($stale -gt 0){ $verdict='STALE' }
$iou=New-Object Text.UTF8Encoding($false)

# 5) 状态文件（每轮覆盖）
$lines=New-Object Collections.Generic.List[string]
$lines.Add('# 线上哨兵 · bharat-map（每 30 分钟自动覆盖）'); $lines.Add('')
$lines.Add('- 时间：'+$stamp)
$lines.Add('- 结论：**'+$verdict+'**（links_bad='+$linksBad+' pages_bad='+$pgBad+' sw_bad='+$swBad+' stale='+$stale+'）')
$lines.Add('- 短链：ok='+$linksOk+' bad='+$linksBad+'  '+$rows)
$lines.Add('- 页面：'+($pgRows -join '  ')+'  '+$vjRow+'  '+$swRow)
$lines.Add('- 期望版：'+$(if($expNum){'v'+$expNum+' ('+$expSrc+')'}else{'n/a ('+$expSrc+')'})+'  实到：'+($buildSeen -join ' '))
$lines.Add('')
$lines.Add('| 段 | 判据 | 失败含义 |'); $lines.Add('|---|---|---|')
$lines.Add('| 短链 | GET 200/206 且字节>0 | aka 短链过期（ttl 7 天）或被限流 → 首包拉不到，冷启动白屏 |')
$lines.Add('| 页面 | http=200 且 body>20000 | Pages 边缘 503 / 部署坏 → 直接打不开 |')
$lines.Add('| 版本 | 页面 __BUILD 与 version.json == 期望版 | Pages 回了旧版/边缘缓存未刷 → 用户看到的还是上一版（体量几乎不变，仅看 200+长度发现不了）|')
$lines.Add('| 缓存层 | sw.js 200 且 >=2000 字符、CACHE == bharat-v<期望>-1 | SW 停在旧版 → 老用户二次打开看旧外壳，页面判据全绿也发现不了；首击 503 是 91B 假响应 |')
[IO.File]::WriteAllText((Join-Path $OutDir 'bharat_live_status.md'), ($lines.ToArray() -join $nl)+$nl, $iou)
$o=[ordered]@{stamp=$stamp;verdict=$verdict;links_ok=$linksOk;links_bad=$linksBad;pages_bad=$pgBad;stale=$stale;expect=$(if($expNum){'v'+$expNum}else{''});expect_src=$expSrc;seen=($buildSeen -join ' ');rows=$rows;pages=(($pgRows -join ' ')+' '+$vjRow+' '+$swRow)}
[IO.File]::WriteAllText((Join-Path $OutDir 'bharat_live_status.json'), (($o | ConvertTo-Json -Depth 4)+$nl), $iou)

# 6) 告警卡（只在坏时生成，不进 msgs 以免自激）
if($bad -gt 0 -or $stale -gt 0){
  if(-not (Test-Path -LiteralPath $AlertDir)){ New-Item -ItemType Directory -Force -Path $AlertDir | Out-Null }
  $af=Join-Path $AlertDir ('bharat_live_'+$ts.ToString('yyyyMMdd_HHmmss')+'.md')
  $al=New-Object Collections.Generic.List[string]
  $al.Add('# 线上哨兵告警 · '+$stamp); $al.Add('')
  $al.Add('结论：**'+$verdict+'**（links_bad='+$linksBad+' pages_bad='+$pgBad+' sw_bad='+$swBad+' stale='+$stale+'）'); $al.Add('')
  $al.Add('- 短链：ok='+$linksOk+' bad='+$linksBad+'  '+$rows)
  $al.Add('- 页面：'+($pgRows -join '  ')+'  '+$vjRow+'  '+$swRow)
  $al.Add('- 期望版：'+$(if($expNum){'v'+$expNum+' ('+$expSrc+')'}else{'n/a'})+'  实到：'+($buildSeen -join ' ')); $al.Add('')
  $al.Add('## 处理'); $al.Add('1) 短链坏 → 按 docs/cdn_health_t6_*.md 时间线起刷链（refresh_run.sh build → 上传 → finish → make_fast → fastpost → deploy → verify_live）')
  $al.Add('2) 页面坏且 3 次重试全败 → 先 curl -sL 复核，再 bash tools/release_close.sh --skip-deploy')
  $al.Add('3) STALE → 线上仍是旧版：先 curl -sL index 查 __BUILD 复核，再 deploy_pages.sh 重推（Pages 缓存靠 cb 与提交触发刷新），最后 verify_live.py 对账')
  [IO.File]::WriteAllText($af, ($al.ToArray() -join $nl)+$nl, $iou)
  W ('ALERT '+$af)
}
W ('SENTINEL '+$stamp+' verdict='+$verdict+' links_ok='+$linksOk+' links_bad='+$linksBad+' pages_bad='+$pgBad+' stale='+$stale+' exp='+$(if($expNum){'v'+$expNum}else{'-'})+' '+($pgRows -join ' ')+' '+$vjRow+' '+$swRow)
if($bad -gt 0 -or $stale -gt 0){ exit 3 }
exit 0
