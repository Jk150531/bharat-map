# neigh_series.ps1 —— 把每 5 分钟轮询攒下的二层邻居行汇总成一条判据
# 输入：D:\Tools\bharat\device_poll_<yyyyMMdd>.log 里的 "NEIGH ... UNICAST_NEIGHBORS total=N xiaomi=M"
#       D:\Tools\bharat\lan_neighbors_<yyyyMMdd>.log 里的 total=/xiaomi= 行与明细行（第 4 列 xiaomi/unknown）
# 输出：一行 SERIES 汇总 + 命中时逐条打 HIT ip mac
# 退出码：0 窗口内出现小米设备 / 3 窗口内 0 次 / 2 无日志
param(
  [string]$LogDir = 'D:\Tools\bharat',
  [int]$Days = 1,
  [string]$Date = ''
)
$ErrorActionPreference = 'Continue'
if (-not $Date) { $Date = (Get-Date -Format 'yyyyMMdd') }
$cut = (Get-Date).AddDays(-($Days - 1)).Date

$polls = Get-ChildItem -LiteralPath $LogDir -Filter 'device_poll_*.log' -ErrorAction SilentlyContinue |
  Where-Object { $_.BaseName -match '(\d{8})$' -and [datetime]::ParseExact($Matches[1], 'yyyyMMdd', $null) -ge $cut }
$neighs = Get-ChildItem -LiteralPath $LogDir -Filter 'lan_neighbors_*.log' -ErrorAction SilentlyContinue |
  Where-Object { $_.BaseName -match '(\d{8})$' -and [datetime]::ParseExact($Matches[1], 'yyyyMMdd', $null) -ge $cut }
if (-not $polls -and -not $neighs) { 'SERIES no-log'; exit 2 }

$rows = @()
foreach ($f in @($polls) + @($neighs)) {
  foreach ($ln in [IO.File]::ReadAllLines($f.FullName)) {
    if ($ln -match 'UNICAST_NEIGHBORS\s+total=(\d+)\s+xiaomi=(\d+)') {
      $tot = [int]$Matches[1]; $xia = [int]$Matches[2]
      $t = if ($ln -match '(\d{2}:\d{2}:\d{2})') { $Matches[1] } else { '--:--:--' }
      $rows += [pscustomobject]@{ File = $f.BaseName; Time = $t; Total = $tot; Xiaomi = $xia }
    }
  }
}
if (-not $rows) { 'SERIES no-neigh-line'; exit 2 }

$hits = @()
foreach ($f in $neighs) {
  foreach ($ln in [IO.File]::ReadAllLines($f.FullName)) {
    $c = $ln -split "`t"
    if ($c.Count -ge 4 -and $c[3] -eq 'xiaomi') { $hits += [pscustomobject]@{ IP = $c[0]; MAC = $c[1]; State = $c[2]; File = $f.BaseName } }
  }
}

$n = $rows.Count
$sumX = ($rows | Measure-Object -Property Xiaomi -Sum).Sum
$first = ($rows | Sort-Object Time | Select-Object -First 1).Time
$last = ($rows | Sort-Object Time | Select-Object -Last 1).Time
$tmin = ($rows | Measure-Object -Property Total -Minimum).Minimum
$tmax = ($rows | Measure-Object -Property Total -Maximum).Maximum
"ROUNDS n=$n first=$first last=$last total_min=$tmin total_max=$tmax xiaomi_sum=$sumX suspect=" + (@($rows | Where-Object { $_.Total -gt 64 }).Count)
foreach ($h in $hits) { 'HIT ' + $h.IP + ' ' + $h.MAC + ' ' + $h.State }
if ($sumX -gt 0 -or $hits.Count -gt 0) { 'SERIES TABLET-ON-LAN hits=' + $hits.Count; exit 0 }
'SERIES NO-XIAOMI window=' + $first + '~' + $last + ' rounds=' + $n
exit 3
