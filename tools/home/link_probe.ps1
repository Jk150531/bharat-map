# link_probe.ps1 -- 7 条 aka 短链存活探测（家机本地跑，不依赖会话、不依赖 vm）
# 用法: powershell -File D:\Tools\bharat\link_probe.ps1 [-NoDone] [-Quiet] [-LogDir 路径]
# 判据: 每条用 HttpWebRequest.AddRange(0,1023) 取头 1KB；HTTP 200 或 206 且字节>0 = alive。任一条不 alive -> rc 3；全 alive -> rc 0；目录/参数错 -> rc 2
# 坑1: aka 对 HEAD 一律回 404（七条全 404，会被误读成「全死」）。必须用 GET。
# 坑2: Windows PowerShell 5.1 里 `-Headers @{Range='bytes=0-1023'}` 直接抛 ArgumentException（Range 是受限头，必须走 AddRange / 对应属性）。所以整段用 System.Net.HttpWebRequest，不靠 Invoke-WebRequest。
# 坑3: 部分链忽略 Range 直接回 200 全量（fast 210KB，约 0.6s），故按 200/206 二选一放行，不按 206 卡。
# 表内 URL 必须与 vm bharat-site/docs/cdn_ledger.tsv 一致（7 条 created=2026-12-31 ttl=7 -> 到期 2027-01-07）；刷新链后同步本表。
# 坑4: 手抄 7 条 id 每周必错一次。现改为优先读 -Urls（默认 D:\Tools\bharat\link_probe_urls.json，
#      由 vm tools/gen_probe_table.py 从台账生成），JSON 不在/坏行/不齐时才退回文件内嵌表，末行 src=json|inline 标明来源。
param([switch]$NoDone,[switch]$Quiet,[string]$LogDir='D:\Tools\bharat',[string]$Urls='D:\Tools\bharat\link_probe_urls.json')
$ErrorActionPreference='Stop'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
if(-not (Test-Path -LiteralPath $LogDir)){ "LINKS ENV-ERR no_logdir $LogDir"; exit 2 }
$log=Join-Path $LogDir ("link_probe_"+ (Get-Date).ToString('yyyyMMdd') +'.log')

$links=@(
 @{k='app';         u='https://aka.doubaocdn.com/s/7jOUiw2twW?gz=1'},
 @{k='boot';        u='https://aka.doubaocdn.com/s/LduCPGqgEy?gz=1'},
 @{k='relief_m';    u='https://aka.doubaocdn.com/s/rC5VJOeHIG'},
 @{k='relief';      u='https://aka.doubaocdn.com/s/xiDChYEcYf'},
 @{k='relief_webp'; u='https://aka.doubaocdn.com/s/5IeTKnDWvc'},
 @{k='fast';        u='https://aka.doubaocdn.com/s/WUgKO8l8Qo'},
 @{k='core';        u='https://aka.doubaocdn.com/s/6JKnrPGI0X'}
)
$src='inline'
if(Test-Path -LiteralPath $Urls){
  try{
    $j=Get-Content -LiteralPath $Urls -Raw -Encoding UTF8 | ConvertFrom-Json
    $order=@('app','boot','relief_m','relief','relief_webp','fast','core')
    $tmp=@(); $miss=@()
    foreach($k in $order){
      $u=$j.$k
      if($u -and $u -match '^https://aka\.doubaocdn\.com/s/'){ $tmp+=(@{k=$k;u=[string]$u}) } else { $miss+=$k }
    }
    if($miss.Count -eq 0 -and $tmp.Count -eq 7){ $links=$tmp; $src='json' }
    else { if(-not $Quiet){ "LINKS URLS-FALLBACK json 不可用(missing=$($miss -join ','))，退回内嵌表" } }
  }catch{ if(-not $Quiet){ "LINKS URLS-FALLBACK json 解析失败，退回内嵌表" } }
}

$ok=0; $bad=0; $first=''; $rows=@()
foreach($l in $links){
  $code='ERR'; $len=0
  try{
    $req=[Net.HttpWebRequest]::Create($l.u)
    $req.Method='GET'
    $req.AllowAutoRedirect=$true
    $req.Timeout=30000
    $req.ReadWriteTimeout=30000
    $req.AddRange(0,1023)
    $resp=$req.GetResponse()
    try{
      $code=[int]$resp.StatusCode
      $cr=$resp.Headers['Content-Range']
      if($cr -and $cr -match '/(\d+)$'){ $len=[long]$Matches[1] } else { $len=[long]$resp.ContentLength }
    } finally { $resp.Close() }
  }catch [Net.WebException]{
    $wr=$_.Exception.Response
    if($wr){ $code=[int]$wr.StatusCode; $len=[long]$wr.ContentLength; $wr.Close() } else { $code='ERR' }
  }
  $alive = (($code -eq 200) -or ($code -eq 206)) -and ($len -gt 0)
  if($alive){ $ok++ } else { $bad++; if(-not $first){ $first=$l.k } }
  $mark = if($alive){''}else{'!BAD '}
  $rows += ("{0}{1}={2}/{3}B" -f $mark,$l.k,$code,$len)
}
$stamp=(Get-Date).ToString('HH:mm:ss')
$line="LINKS $stamp src=$src total=$($links.Count) ok=$ok bad=$bad first_bad=$first " + ($rows -join ' ')
[IO.File]::AppendAllText($log,$line+"`r`n",(New-Object System.Text.UTF8Encoding($false)))
if(-not $Quiet){ $line }
if($bad -gt 0 -and -not $NoDone){
  $done='D:\DoubaoBus\done\38459493251114242.md'
  $raw=[IO.File]::ReadAllText($done)
  if(-not $raw.EndsWith("`n")){ $raw+="`r`n" }
  $msg="$stamp|LINK-ALERT 短链 $bad/$($links.Count) 条不 alive（first_bad=$first），先查是否到期（台账 2027-01-07）或被替换；刷新后同步 link_probe.ps1 表内 URL|D:\Tools\bharat\link_probe.ps1|BLOCKED"
  [IO.File]::WriteAllText($done,$raw+$msg+"`r`n",(New-Object System.Text.UTF8Encoding($false)))
}
if($bad -gt 0){ exit 3 }
exit 0