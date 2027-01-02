# lan_reach.ps1 —— 用「本机能否与同网段其他终端单播互通」来排除 AP 隔离/访客网络这一支
# 逻辑：真机 BLOCKED 还剩三种解释——没连这个 SSID / 连的是访客网络或独立频段 / 路由器开了 AP 隔离。
# AP 隔离的特征是「站与站之间完全不通、只能各自通网关」。所以只要本机 ping 得通任一台非网关终端，
# 隔离这一支就能从「可能原因」里划掉，剩下的只能是平板根本没跟本机在同一个 L2。
# 退出码：0 至少一台非网关终端可达（隔离排除）/ 3 全部不可达（隔离或频段隔离嫌疑）/ 2 没有可用邻居
param(
  [string]$LogDir = 'D:\Tools\bharat',
  [int]$Max = 12,
  [string]$Router = '192.168.1.1'
)
$ErrorActionPreference = 'Continue'
$log = Join-Path $LogDir ('lan_reach_' + (Get-Date -Format 'yyyyMMdd') + '.log')
function Say($m) {
  $line = (Get-Date -Format 'HH:mm:ss') + ' ' + $m
  [IO.File]::AppendAllText($log, $line + "`n", (New-Object Text.UTF8Encoding($false)))
  Write-Output $line
}

$rows = @()
foreach ($x in Get-NetNeighbor -AddressFamily IPv4 -ErrorAction SilentlyContinue) {
  $ip = $x.IPAddress
  if ($ip -match '^(224|225|226|227|228|229|23[0-9]|24[0-9]|25[0-5])\.') { continue }
  if ($x.LinkLayerAddress -eq 'FF-FF-FF-FF-FF-FF') { continue }
  if ($x.LinkLayerAddress -eq '00-00-00-00-00-00') { continue }
  if ($x.State -eq 'Incomplete') { continue }
  if ($ip -match '^(169\.254|100)\.') { continue }   # 链路本地/Tailscale 等非本网段条目，混进总数会把 6/6 说成 8/10
  if ($ip -eq $Router) { continue }
  $rows += $ip
}
$rows = @($rows | Select-Object -Unique | Select-Object -First $Max)
if (-not $rows) { Say 'LAN_REACH no-neighbor'; exit 2 }

$ok = 0
foreach ($ip in $rows) {
  $r = Test-Connection -ComputerName $ip -Count 1 -Quiet -ErrorAction SilentlyContinue
  if ($r) { $ok++ }
  Say ('REACH ' + $ip + ' ping=' + $(if ($r) { 'ok' } else { 'FAIL' }))
}
Say ('LAN_REACH total=' + $rows.Count + ' ok=' + $ok + ' fail=' + ($rows.Count - $ok))
if ($ok -gt 0) { Say 'ISOLATION ruled-out(本机与同网段终端可单播互通)'; exit 0 }
Say 'ISOLATION suspect(非网关终端全不可达：AP 隔离或独立频段/访客网络)'; exit 3
