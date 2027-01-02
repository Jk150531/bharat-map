# 家机看门：反复跑 device_find_home.ps1，一旦真机（小米平板 5 nabu / 21051182C）出现就自动接手验收
# 用法： powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_watch_home.ps1 [-Rounds 3] [-IntervalSec 60] [-Url ...]
#       不传 -Rounds 则一直看（Ctrl+C 停）。退出码 0=FOUND并已接手 3=看板期满仍 NO-DEVICE 5=UNAUTHORIZED 6=BOGUS-SCAN 4=DEP-MISSING
param(
  [int]$Rounds = 0,
  [int]$IntervalSec = 300,
  [string]$Url = 'https://jk150531.github.io/bharat-map/selfcheck.html?cb=watch',
  [string]$Adb = 'D:\Tools\platform-tools\adb.exe',
  [string]$Find = 'D:\Tools\bharat\device_find_home.ps1',
  [string]$OutDir = 'D:\Tools\bharat\watch',
  [int]$E = 3569,
  [int]$MaxTries = 6,
  [string]$Bus = 'D:\DoubaoBus\device',
  [switch]$SkipIfFound
)

$ErrorActionPreference = 'SilentlyContinue'
if (-not (Test-Path -LiteralPath $OutDir)) { New-Item -ItemType Directory -Path $OutDir | Out-Null }
$watchLog = Join-Path $OutDir 'watch.log'
function W($s) {
  $line = (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss') + ' ' + $s
  [IO.File]::AppendAllText($watchLog, $line + "`r`n", (New-Object Text.UTF8Encoding($false)))
  Write-Output $line
}

# 二进制安全截图（PowerShell 的 > 重定向会把 native 输出当文本编码，screencap 的 PNG 会被写坏）
function Grab($serial, $png) {
  $psi = New-Object Diagnostics.ProcessStartInfo
  # .cmd/.bat 桩或包装器必须经 cmd 启动；真 adb.exe 直接起
  $ext = [IO.Path]::GetExtension($Adb).ToLower()
  if ($ext -eq '.cmd' -or $ext -eq '.bat') {
    $psi.FileName = $env:ComSpec
    $psi.Arguments = '/c "' + $Adb + '" -s ' + $serial + ' exec-out screencap -p'
  } else {
    $psi.FileName = $Adb
    $psi.Arguments = '-s ' + $serial + ' exec-out screencap -p'
  }
  $psi.UseShellExecute = $false
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError = $true
  $p = [Diagnostics.Process]::Start($psi)
  $fs = [IO.File]::Create($png)
  $p.StandardOutput.BaseStream.CopyTo($fs)
  $fs.Close()
  $p.WaitForExit(60000) | Out-Null
  return (Get-Item -LiteralPath $png).Length
}

# 收口结果回传总线：脚本在家机跑，判完只有翻 watch 日志才知道；这里把结论同时落到总线目录，
# 云主机 / 单位机 / 下一轮 agent 直接读这一份，不必再去 find_*.log 里找。
if (-not (Test-Path -LiteralPath $Bus)) { New-Item -ItemType Directory -Path $Bus | Out-Null }
$busMd = Join-Path $Bus 'bharat_device_status.md'
$busJs = Join-Path $Bus 'bharat_device_status.json'
function Publish($verdict, $ser, $try, $at, $png, $res, $round, [switch]$Copy) {
  $shot2 = $png
  $res2 = $res
  if ($Copy -and $png -and (Test-Path -LiteralPath $png)) {
    $shot2 = Join-Path $Bus ([IO.Path]::GetFileName($png))
    Copy-Item -LiteralPath $png -Destination $shot2 -Force
  }
  if ($Copy -and $res -and (Test-Path -LiteralPath $res)) {
    $res2 = Join-Path $Bus ([IO.Path]::GetFileName($res))
    Copy-Item -LiteralPath $res -Destination $res2 -Force
  }
  $md = '# 真机验收状态（家机看门脚本自动写·别手改）' + "`r`n`r`n" +
        '- 结论：' + $verdict + "`r`n" +
        '- 设备：' + $ser + "`r`n" +
        '- 轮次 / 尝试：第 ' + $round + ' 轮 · attempts=' + $try + "`r`n" +
        '- 时间：' + $at + "`r`n" +
        '- 截图：' + $shot2 + "`r`n" +
        '- 结果行：' + $res2 + "`r`n"
  [IO.File]::WriteAllText($busMd, $md, (New-Object Text.UTF8Encoding($false)))
  $o = [ordered]@{ verdict = $verdict; serial = $ser; attempts = $try; round = $round; at = $at; shot = $shot2; result = $res2; url = $Url; host = $env:COMPUTERNAME }
  [IO.File]::WriteAllText($busJs, ($o | ConvertTo-Json), (New-Object Text.UTF8Encoding($false)))
}
$mark = Join-Path $OutDir 'FOUND.txt'
# 计划任务每 5 分钟叫醒一次，找到过一次就别反复去开页面打扰平板
if ($SkipIfFound -and (Test-Path -LiteralPath $mark)) { exit 0 }
W ('== watch start rounds=' + $Rounds + ' interval=' + $IntervalSec + 's adb=' + $Adb)
$i = 0
while ($true) {
  $i++
  $log = Join-Path $OutDir ('find_' + (Get-Date -Format 'HHmmss') + '.log')
  $null = & $Find -Out $log -Adb $Adb
  $rc = $LASTEXITCODE
  # PS 5.1（计划任务里跑的 powershell.exe）下 $LASTEXITCODE 常为空，退出码不可靠；
  # 以 find 写进日志的 RESULT 词为准，退出码只做兜底。
  $rt = ''
  $last = (Get-Content -LiteralPath $log -Tail 1)
  if ($last -match 'RESULT (\S+)') { $rt = $Matches[1] }
  $map = @{ 'FOUND' = 0; 'NO-DEVICE' = 3; 'DEP-MISSING' = 4; 'UNAUTHORIZED' = 5; 'BOGUS-SCAN' = 6 }
  if ($rt -and $map.ContainsKey($rt)) { $rc = $map[$rt] } elseif ($rc -eq $null -or $rc -eq '') { $rc = 1 }
  $tail = $last
  W ('ROUND ' + $i + ' rc=' + $rc + ' ' + $tail)

  if ($rc -eq 0) {
    # 找到：解析 serial，打开自检页，抓一帧，落一份收口记录
    $ser = ''
    foreach ($ln in (Get-Content -LiteralPath $log)) { if ($ln -match 'RESULT FOUND serial=(\S+)') { $ser = $Matches[1] } }
    W ('FOUND serial=' + $ser + ' -> 打开自检页 ' + $Url)
    $null = & $Adb -s $ser shell am start -a android.intent.action.VIEW -d $Url com.android.chrome
    Start-Sleep -Seconds 15
    $png = Join-Path $OutDir ('accept_' + (Get-Date -Format 'yyyyMMdd_HHmmss') + '_' + $ser + '.png')
    $sz = Grab $ser $png
    W ('SHOT ' + $png + ' bytes=' + $sz)

    # 自动读回结果：Chrome 页面正文会进无障碍树，uiautomator dump 能取到 RESULT 那行
    $xml = Join-Path $OutDir ('ui_' + $ser + '.xml')
    if (Test-Path -LiteralPath $xml) { Remove-Item -LiteralPath $xml -Force }
    $null = & $Adb -s $ser shell uiautomator dump /sdcard/bharat_ui.xml
    Start-Sleep -Seconds 2
    $null = & $Adb -s $ser pull /sdcard/bharat_ui.xml $xml
    $raw = ''
    $line = ''
    if (Test-Path -LiteralPath $xml) { $raw = Get-Content -LiteralPath $xml -Raw }
    if ($raw) {
      # 页面的 RESULT 行是 span + 若干文本节点拼出来的，dump 里可能被切成多个 text 属性；
      # 所以先按文档顺序把所有 text="" 取出来用空格连成一条，再从中截 RESULT 段。
      $tt = @([regex]::Matches($raw, 'text="([^"]*)"') | ForEach-Object { $_.Groups[1].Value })
      $joined = ($tt -join ' ')
      $m = [regex]::Match($joined, 'RESULT\s+(PASS|FAIL)([^"<]*)')
      if ($m.Success) {
        $line = 'RESULT ' + $m.Groups[1].Value + $m.Groups[2].Value
        $cut = $line.IndexOf(' 复制')
        if ($cut -gt 0) { $line = $line.Substring(0, $cut) }
        if ($line.Length -gt 240) { $line = $line.Substring(0, 240) }
        $line = $line.Trim()
      }
    }
    if ($line) {
      W ('AUTOREAD ' + $line)
      # 与 tools/selfcheck_judge.py 同义镜像：行首加 PASS/FAIL 判定、四字段齐、tofu/blank==0、
      # total==E、notdefJudge==1、notdefRefs 分子>=2（分母不参与）。缺任一字段即 REJECT，不做兜底放行。
      $why = @()
      $head = if ($line -match '^RESULT\s+(\S+)') { $Matches[1] } else { '' }
      if ($head -ne 'PASS') { $why += ('页面自身给出 ' + $(if ($head) { $head } else { '空' })) }
      $f = @{}
      foreach ($k in @('tofu', 'blank', 'total', 'notdefJudge', 'notdefRefs')) {
        $mm = [regex]::Match($line, $k + '=([^\s]+)')
        if ($mm.Success) { $f[$k] = $mm.Groups[1].Value } else { $why += ('缺字段 ' + $k) }
      }
      if ($f.ContainsKey('tofu') -and $f.ContainsKey('blank')) {
        $tv = 0; $bv = 0
        if ([int]::TryParse($f['tofu'], [ref]$tv) -and $tv -ne 0) { $why += ('tofu!=' + 0) }
        if ([int]::TryParse($f['blank'], [ref]$bv) -and $bv -ne 0) { $why += ('blank!=' + 0) }
      }
      if ($f.ContainsKey('total')) { $n = 0; if (-not [int]::TryParse($f['total'], [ref]$n) -or $n -ne $E) { $why += ('total!=' + $E) } }
      if ($f.ContainsKey('notdefJudge') -and $f['notdefJudge'] -ne '1') { $why += ('notdefJudge!=1') }
      if ($f.ContainsKey('notdefRefs')) {
        if ($f['notdefRefs'] -match '^(\d+)/') { if ([int]$Matches[1] -lt 2) { $why += 'notdefRefs<2' } }
        else { $why += 'notdefRefs格式坏' }
      }
      $verdict = if ($why.Count -eq 0) { 'ACCEPT' } else { 'REJECT why=' + ($why -join ',') }
      W ('AUTOREAD-JUDGE ' + $verdict)
      [IO.File]::WriteAllText((Join-Path $OutDir ('result_' + $ser + '.txt')), ($line + "`r`nVERDICT " + $verdict + "`r`nat=" + (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss') + "`r`n"), (New-Object Text.UTF8Encoding($false)))
    } else {
      W ('AUTOREAD none hint=界面没读到 RESULT（可能页面未渲染完/前台的仍是别的窗口），退回人工：平板端点『复制结果』回传')
      W ('TODO 平板端点：点『复制结果』把 RESULT 行回传 → tools/selfcheck_judge.py 复核（权威判据在云主机）')
      $verdict = 'none'
    }
    # 收口状态机：只有判到 ACCEPT 才写 FOUND.txt（终态，之后不再打扰平板）。
    # 没读到/没判过就写 SEEN.txt 记尝试次数，下一轮继续读（页面可能只是还没渲染完）；
    # 试满 -MaxTries 次仍拿不到才写 FOUND.txt(verdict=NONE) 收手，留人工回路。
    $seen = Join-Path $OutDir 'SEEN.txt'
    $try = 1
    if (Test-Path -LiteralPath $seen) {
      $sv = Get-Content -LiteralPath $seen -Raw
      if ($sv -match 'attempts=(\d+)') { $try = [int]$Matches[1] + 1 }
    }
    $at = (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss')
    $acc = $false
    if ($verdict -eq 'ACCEPT') { $acc = $true }
    if ($acc) {
      [IO.File]::WriteAllText($mark, ('serial=' + $ser + "`r`nurl=" + $Url + "`r`nshot=" + $png + "`r`nverdict=ACCEPT`r`nattempts=" + $try + "`r`nat=" + $at + "`r`n"), (New-Object Text.UTF8Encoding($false)))
      W ('CLOSE ACCEPT attempts=' + $try + ' → 写 FOUND.txt，后续轮次跳过')
    Publish 'ACCEPT' $ser $try $at $png (Join-Path $OutDir ('result_' + $ser + '.txt')) $i -Copy
      exit 0
    }
    if ($try -lt $MaxTries) {
      [IO.File]::WriteAllText($seen, ('serial=' + $ser + "`r`nattempts=" + $try + "`r`nlastverdict=" + $verdict + "`r`nat=" + $at + "`r`n"), (New-Object Text.UTF8Encoding($false)))
      W ('RETRY ' + $try + '/' + $MaxTries + ' 未得 ACCEPT（' + $verdict + '）→ 下一轮重开页面再读，不写 FOUND.txt')
    Publish ('RETRY ' + $verdict) $ser $try $at $png (Join-Path $OutDir ('result_' + $ser + '.txt')) $i
      exit 7
    }
    [IO.File]::WriteAllText($mark, ('serial=' + $ser + "`r`nurl=" + $Url + "`r`nshot=" + $png + "`r`nverdict=NONE`r`nattempts=" + $try + "`r`nat=" + $at + "`r`n"), (New-Object Text.UTF8Encoding($false)))
    W ('GIVEUP 试满 ' + $try + ' 次未得 ACCEPT（' + $verdict + '）→ 写 FOUND.txt(verdict=NONE) 收手，回人工回路')
    Publish 'GIVEUP' $ser $try $at $png (Join-Path $OutDir ('result_' + $ser + '.txt')) $i -Copy
    exit 0
  }
  if ($rc -eq 4 -or $rc -eq 6) { W ('STOP 环境不合格（rc=' + $rc + '），本机结论不算数，先修环境'); exit $rc }
  if ($rc -eq 5) { W 'STOP 平板在线但未授权，去平板上点允许后重跑'; exit 5 }
  # NO-DEVICE 也要在总线留痕：否则 D:\DoubaoBus\device 永远 0 文件，外面看不到「还在等设备」。
  # 只覆盖写，不追加；FOUND/ACCEPT 那条路径仍由 Publish 写更详细的一份。
  $lastR = ''
  if (Test-Path -LiteralPath $log) { $lastR = (Select-String -LiteralPath $log -Pattern 'RESULT \S+' | Select-Object -Last 1).Line }
  if (-not $lastR) { $lastR = 'RESULT NO-DEVICE (no log line)' }
  $atN = (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss')
  $next = '把平板连家里 Wi-Fi(192.168.1.0/24) 或插 USB 后等下一轮；也可手动跑 usb_probe.ps1 -Adb 验证'
  $mdN = '# 真机验收状态（家机看门脚本自动写·别手改）' + "`r`n`r`n" +
         '- 结论：NO-DEVICE（还没看到平板，仍未验收）' + "`r`n" +
         '- 时间：' + $atN + "`r`n" +
         '- 轮次：第 ' + $i + ' 轮 / 计划轮数 ' + $Rounds + "`r`n" +
         '- 日志末行：' + $lastR + "`r`n" +
         '- 五路证据口径：adb direct / mdns / open5555 / transparent 全 0 即设备不在场' + "`r`n" +
         '- 日志：' + $log + "`r`n" +
         '- 下一步：' + $next + "`r`n" +
         '- 说明：本文件在每轮结束时覆盖写；一旦判到 ACCEPT 会改写成带截图与结果行的那份。' + "`r`n"
  [IO.File]::WriteAllText($busMd, $mdN, (New-Object Text.UTF8Encoding($false)))
  $oN = [ordered]@{ verdict='NO-DEVICE'; round=$i; rounds=$Rounds; at=$atN; lastline=$lastR; log=$log; next=$next; host=$env:COMPUTERNAME }
  [IO.File]::WriteAllText($busJs, ($oN | ConvertTo-Json), (New-Object Text.UTF8Encoding($false)))
  W ('BUS 写 NO-DEVICE 状态 -> ' + $busMd)
  if ($Rounds -gt 0 -and $i -ge $Rounds) { W ('END ' + $i + ' 轮仍 NO-DEVICE, 不等 interval'); exit 3 }
  Start-Sleep -Seconds $IntervalSec
}
