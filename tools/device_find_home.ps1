# 家机专用：真机（小米平板 5 nabu / 21051182C）在场检查
# 为什么不用 vm 的 tools/device_find.py：vm 没 adb，且 us NAT 对任意地址都回成功（open5555=254 假象）。
# 用法： powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_find_home.ps1 [-Cidr 192.168.1.0/24] [-Out 日志路径]
# 退出码：0=FOUND(adb 里有 device) 3=NO-DEVICE 5=UNAUTHORIZED(有 unauthorized/offline) 6=BOGUS-SCAN(本网对任意地址都通)
param(
  [string]$Cidr = '192.168.1.0/24',
  [string]$Out  = 'D:\Tools\bharat\device_find_home.log',
  [string]$Adb  = 'D:\Tools\platform-tools\adb.exe'
)

$ErrorActionPreference = 'SilentlyContinue'
$lines = New-Object System.Collections.ArrayList
function Say($s) { [void]$lines.Add($s); Write-Output $s }

function Probe($ip, $port = 5555, $ms = 900) {
  $c = New-Object Net.Sockets.TcpClient
  try {
    $t = $c.BeginConnect($ip, $port, $null, $null)
    if (-not $t.AsyncWaitHandle.WaitOne($ms)) { return $false }
    $c.EndConnect($t); return $true
  } catch { return $false } finally { $c.Close() }
}

Say ("== " + (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss') + " device_find_home host=" + $env:COMPUTERNAME)

# 0 依赖闸：本机没 adb 就别出结论
if (-not (Test-Path -LiteralPath $Adb)) {
  Say ("RESULT DEP-MISSING adb=" + $Adb + " hint=这台机没 platform-tools，换 JACKIE-HOME")
  [IO.File]::WriteAllLines($Out, $lines, (New-Object Text.UTF8Encoding($false)))
  exit 4
}
Say ("ADB " + $Adb)

# 1 透明网络闸：RFC5737 保留地址也通 => 本网段扫描不可信
$trans = @('192.0.2.1', '198.51.100.1', '203.0.113.1') | Where-Object { Probe $_ 5555 900 }
Say ("TRANSPARENT n=" + @($trans).Count + " [" + ($trans -join ',') + "]")

# 2 adb 直连 + mDNS
$dev = (& $Adb devices -l) -join "`n"
Say ("DIRECT " + (($dev -split "`n" | Where-Object { $_ -match '\s(device|unauthorized|offline)\s*$' -or $_ -match '\s(device|unauthorized|offline)\s' }) -join ' | '))
$md = (& $Adb mdns services) -join ' | '
Say ("MDNS " + $md)

# 3 局域网 5555 扫描
$oct = ($Cidr -split '/')[0]
$base = ($oct -split '\.')[0..2] -join '.'
$sw = [Diagnostics.Stopwatch]::StartNew()
$pend = @{}
foreach ($i in 1..254) {
  $ip = "$base.$i"
  $c = New-Object Net.Sockets.TcpClient
  $t = $c.BeginConnect($ip, 5555, $null, $null)
  $pend[$ip] = @($c, $t)
}
$hits = New-Object System.Collections.ArrayList
foreach ($k in $pend.Keys) {
  $c = $pend[$k][0]; $t = $pend[$k][1]
  if ($t.AsyncWaitHandle.WaitOne(1200)) { try { $c.EndConnect($t); [void]$hits.Add($k) } catch { } }
  $c.Close()
}
$sw.Stop()
Say ("SCAN " + $Cidr + " hosts=254 open5555=" + $hits.Count + " " + [math]::Round($sw.Elapsed.TotalSeconds, 1) + "s [" + ($hits -join ',') + "]")

if (@($trans).Count -gt 0 -and $hits.Count -gt 0) {
  Say ("RESULT BOGUS-SCAN open5555=" + $hits.Count + " transparent=" + ($trans -join ',') + " hint=本网对任意地址都回成功，扫描数不可当真")
  [IO.File]::WriteAllLines($Out, $lines, (New-Object Text.UTF8Encoding($false)))
  exit 6
}

# 4 逐台 connect 并核对型号
foreach ($h in $hits) { [void](& $Adb connect "${h}:5555") }
$dev2 = (& $Adb devices -l) -join "`n"
$ok = @($dev2 -split "`n" | Where-Object { $_ -match '\bdevice\b' })
$pendDev = @($dev2 -split "`n" | Where-Object { $_ -match '\b(unauthorized|offline)\b' })
if ($ok.Count -gt 0) {
  foreach ($d in $ok) {
    $ser = ($d -split '\s+')[0]
    $model = (& $Adb -s $ser shell getprop ro.product.model) -join ''
    $devc = (& $Adb -s $ser shell getprop ro.product.device) -join ''
    $rel = (& $Adb -s $ser shell getprop ro.build.version.release) -join ''
    Say ("RESULT FOUND serial=" + $ser + " model=" + $model.Trim() + " device=" + $devc.Trim() + " android=" + $rel.Trim())
  }
  [IO.File]::WriteAllLines($Out, $lines, (New-Object Text.UTF8Encoding($false)))
  exit 0
}
if ($pendDev.Count -gt 0) {
  Say ("RESULT UNAUTHORIZED " + ($pendDev -join ' | ') + " hint=平板端点允许调试后重跑")
  [IO.File]::WriteAllLines($Out, $lines, (New-Object Text.UTF8Encoding($false)))
  exit 5
}
Say ("RESULT NO-DEVICE cidr=" + $Cidr + " direct=0 mdns=0 open5555=" + $hits.Count + " transparent=0")
[IO.File]::WriteAllLines($Out, $lines, (New-Object Text.UTF8Encoding($false)))
exit 3
