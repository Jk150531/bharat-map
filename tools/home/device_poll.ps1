# device_poll.ps1 —— 单发式真机轮询（给计划任务用，不占控制台、不依赖 Agent 会话）
# 与 device_watch.ps1 的区别：watch 是循环挂机（8h 到点就死）；poll 每次只跑一轮，由计划任务每 5 分钟拉起一次，
# 所以设备几时上线都能接住，也不会因为会话结束而断线。
# 用法:
#   pwsh -NoProfile -File D:\Tools\bharat\device_poll.ps1                 # 常规一轮
#   pwsh -NoProfile -File D:\Tools\bharat\device_poll.ps1 -Adb D:\Tools\bharat\fakeadb.cmd -FakeModel RMX5062  # 自证
# 退出码: 0 已验收 PASS / 4 有设备但 CDP 验收未过 / 5 adb 未授权 / 3 未发现设备 / 6 已在跑 / 2 参数错
param(
  [string]$Adb = 'D:\Tools\platform-tools\adb.exe',
  [string]$FindScript = 'D:\Tools\bharat\device_find.py',
  [string]$AcceptScript = 'D:\Tools\bharat\device_accept.py',
  [string]$AcceptArgs = '--probe --base https://jk150531.github.io/bharat-map/',
  [string]$LogDir = 'D:\Tools\bharat',
  [string]$DoneFile = 'D:\DoubaoBus\done\38459493251114242.md',
  [string]$StateFile = 'D:\Tools\bharat\device_poll.state',
  [string]$FakeModel = '',
  [string]$FakeDevice = '',
  [string]$NeighSim = '',
  [switch]$NoDone
)
$ErrorActionPreference = 'Continue'
if(-not (Test-Path -LiteralPath $FindScript)) { 'ERR find-script missing'; exit 2 }
if(-not (Test-Path -LiteralPath $Adb)) { 'ERR adb missing: ' + $Adb; exit 2 }

# 同一时刻只允许一个实例（计划任务与手工触发可能撞车）
$mutex = New-Object System.Threading.Mutex($false, 'Global\BharatDevicePoll')
if(-not $mutex.WaitOne(0)) { 'SKIP already running'; exit 6 }

$log = Join-Path $LogDir ('device_poll_' + (Get-Date -Format 'yyyyMMdd') + '.log')
function Say($m) {
  $line = (Get-Date -Format 'HH:mm:ss') + ' ' + $m
  [IO.File]::AppendAllText($log, $line + "`n", (New-Object Text.UTF8Encoding($false)))
  Write-Output $line
}

if ($FakeModel) { $env:FAKE_MODEL = $FakeModel }
if ($FakeDevice) { $env:FAKE_DEVICE = $FakeDevice }

$fo = & python $FindScript --auto --adb $Adb 2>&1
$frc = $LASTEXITCODE
$ftail = ($fo | Where-Object { $_ -match 'RESULT' } | Select-Object -Last 1)
Say ("POLL find_rc=$frc " + $ftail)
# 每轮先看二层邻居：ARP 有流量才有条目，所以「有小米 OUI」比「5555 不通」更早说明平板在网
$neigh = 'D:\Tools\bharat\lan_neighbors.ps1'
$nl = ''
$xiaIps = @()
if (Test-Path -LiteralPath $neigh) {
  $no = & powershell -NoProfile -ExecutionPolicy Bypass -File $neigh 2>&1
  $nh = ($no | Where-Object { $_ -match 'UNICAST_NEIGHBORS' } | Select-Object -Last 1)
  if ($nh) { $nl = $nh.Trim(); Say ('NEIGH ' + $nl) }
  # 明细行按 TAB 切：IP / MAC / State / Vendor / Name；Vendor 必须逐字等于 XIAOMI（大小写敏感、且要满 4 列），
  # 否则汇总行 xiaomi=0 会被 -match 大小写不敏感地命中，把整行当 IP 写进 BLOCKED（11:45 踩过）
  $xiaIps = @($no | ForEach-Object {
      $c = $_.Trim() -split "`t"
      if ($c.Count -ge 4 -and $c[3] -ceq 'XIAOMI' -and $c[0] -match '^\d+\.\d+\.\d+\.\d+$') { $c[0] }
    })
}
if ($NeighSim) { $xiaIps = @($NeighSim -split '[;,]' | ForEach-Object { $_.Trim() } | Where-Object { $_ }); Say ('SIM neigh_xiaomi=[' + ($xiaIps -join ',') + ']') }

# 每轮顺手探测 7 条 aka 短链（GET+Range 1KB，约 1.7s/轮）：短链到期(2027-01-07)或被替换会在这里先露头
$lp = 'D:\Tools\bharat\link_probe.ps1'
if (Test-Path -LiteralPath $lp) {
  $lo = & powershell -NoProfile -ExecutionPolicy Bypass -File $lp 2>&1
  $lrc = $LASTEXITCODE
  $ll = ($lo | Where-Object { $_ -match '^LINKS ' } | Select-Object -Last 1)
  if ($ll) { Say ('LINK rc=' + $lrc + ' ' + $ll.Trim()) }
}
# 没发现设备时再判一次「为什么没发现」：能单播互通 → AP 隔离排除，剩「不同一 L2」或「无线调试没开」
if ($frc -eq 3) {
  $lr = 'D:\Tools\bharat\lan_reach.ps1'
  if (Test-Path -LiteralPath $lr) {
    $ro = & powershell -NoProfile -ExecutionPolicy Bypass -File $lr 2>&1
    $rr = $LASTEXITCODE
    $rl = ($ro | Where-Object { $_ -match 'LAN_REACH|ISOLATION' } | ForEach-Object { $_.Trim() }) -join ' '
    Say ('DIAG reach_rc=' + $rr + ' ' + $rl)
  }
}

# 第三路判据：Tailscale 对端。平板若装了 TS，即使不同一 L2 也会以 100.x 出现、平台字段为 android；
# 这一路能把「不在 L2」和「无线调试没开」分开，并给出 adb over tailscale 的备用入口
$tsExe = 'C:\Program Files\Tailscale\tailscale.exe'
if ($frc -eq 3 -and (Test-Path -LiteralPath $tsExe)) {
  $to = & $tsExe status 2>&1
  $tsRows = @($to | Where-Object { $_ -match '^\d+\.\d+\.\d+\.\d+\s' })
  $andRows = @($tsRows | Where-Object { ($_ -split '\s+')[3] -match 'android' })
  $andIps = @($andRows | ForEach-Object { ($_ -split '\s+')[0] })
  $tsOpen = 0
  foreach ($ip in $andIps) {
    $c = New-Object Net.Sockets.TcpClient
    try { $c.ConnectAsync($ip, 5555).Wait(800); if ($c.Connected) { $tsOpen++ } } catch { }
    $c.Close()
  }
  Say ('TS peers=' + $tsRows.Count + ' android=' + $andIps.Count + ' open5555=' + $tsOpen + ' ips=[' + ($andIps -join ',') + ']')
  if ($tsOpen -gt 0) {
    foreach ($ip in $andIps) { & $Adb connect ($ip + ':5555') 2>&1 | Out-Null }
    $fo = & python $FindScript --auto --adb $Adb 2>&1
    $frc = $LASTEXITCODE
    $ftail = ($fo | Where-Object { $_ -match 'RESULT' } | Select-Object -Last 1)
    Say ('POLL find_rc=' + $frc + ' (via ts) ' + $ftail)
  }
}


function Notify($status, $msg) {
  if ($NoDone) { return }
  $prev = ''
  if (Test-Path -LiteralPath $StateFile) { $prev = (Get-Content -LiteralPath $StateFile -Raw).Trim() }
  if ($prev -eq $status) { Say "DONE skipped (state already $status)"; return }
  [IO.File]::WriteAllText($StateFile, $status, (New-Object Text.UTF8Encoding($false)))
  if (-not (Test-Path -LiteralPath $DoneFile)) { Say 'DONE file missing, not written'; return }
  $raw = [IO.File]::ReadAllText($DoneFile)
  $pad = if ($raw.EndsWith("`n")) { '' } else { "`n" }
  $line = (Get-Date -Format 'HH:mm') + '|' + $msg + '|' + $DoneFile + '|' + $status
  [IO.File]::AppendAllText($DoneFile, $pad + $line + "`n", (New-Object Text.UTF8Encoding($false)))
  Say "DONE written status=$status"
}

switch ($frc) {
  3 {
    # 有小米 OUI 但 5555 不通 = 设备在网、无线调试没开：用邻居 IP 定向连一次，并把结论写成 BLOCKED 回执（只在状态变化时写一次）
    if ($xiaIps.Count -gt 0) {
      $okN = 0
      foreach ($ip in $xiaIps) {
        $r = & $Adb connect ($ip + ':5555') 2>&1 | Select-Object -Last 1
        if ("$r" -match 'connected') { $okN++ }
      }
      Say ('ADBSTATE in-net-no-adb xiaomi=' + $xiaIps.Count + ' ips=[' + ($xiaIps -join ',') + '] adb_ok=' + $okN)
      if ($okN -gt 0) {
        $fo = & python $FindScript --auto --adb $Adb 2>&1
        $frc2 = $LASTEXITCODE
        Say ('POLL find_rc=' + $frc2 + ' (via neigh-ip) ' + (($fo | Where-Object { $_ -match 'RESULT' } | Select-Object -Last 1)))
        if ($frc2 -eq 0) { $frc = 0 } else { Notify 'BLOCKED' ('邻居 IP 已连上 adb 但 device_find 仍失败（rc=' + $frc2 + '）'); exit 3 }
      } else {
        Notify 'BLOCKED' ('设备在网但无线调试未开（ARP 见小米 OUI ip=' + ($xiaIps -join ',') + '），在平板开无线调试后计划任务自动接住')
        exit 3
      }
    }
    if ($frc -eq 3) { Say 'RESULT NO-DEVICE（只记日志，不写回执）'; exit 3 }
  }
  5 { Say 'RESULT UNAUTHORIZED（平板没点“允许USB调试”）'; Notify 'BLOCKED' '真机在网但 adb 未授权（unauthorized），需在平板上点一次“允许USB调试”，之后计划任务会自动接住'; exit 5 }
  0 { }
  default { Say "RESULT find-error rc=$frc"; exit $frc }
}

$ao = & python $AcceptScript --adb $Adb @($AcceptArgs -split ' ') 2>&1
$arc = $LASTEXITCODE
$atail = ($ao | Where-Object { $_ -match 'RESULT|PASS|FAIL' } | Select-Object -Last 2) -join ' | '
Say ("POLL accept_rc=$arc " + $atail)
if ($arc -eq 0) { Notify 'OK' '真机准入 PASS：计划任务 BharatDevicePoll 自动发现设备并跑完 device_accept --probe（CDP+字体探针）'; exit 0 }
Notify 'BLOCKED' "真机已发现但验收未过（device_accept rc=$arc）：$atail"; exit 4
