#requires -Version 5.1
# watch_health.ps1 - one-shot health read of the BHARAT_device_watch chain (ASCII only, no BOM needed)
# usage: powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\watch_health.ps1
param(
  [string]$Log = 'D:\Tools\bharat\watch\watch.log',
  [string]$WatchDir = 'D:\Tools\bharat\watch',
  [string]$BusDir = 'D:\DoubaoBus\device',
  [int]$StaleMin = 12
)
$ErrorActionPreference = 'Stop'
$out = @()
$verdict = 'OK'
if (-not (Test-Path -LiteralPath $Log)) { Write-Output 'VERDICT=NOLOG'; exit 3 }
$lines = Get-Content -LiteralPath $Log
$rnd = @($lines | Where-Object { $_ -match 'ROUND \d+ rc=' })
if ($rnd.Count -eq 0) { Write-Output 'VERDICT=NOROUND'; exit 3 }
$last = $rnd[-1]
$lastTs = [datetime]$last.Substring(0, 19)
$ageMin = [math]::Round((((Get-Date) - $lastTs).TotalMinutes), 1)
$lastRc = ($last -split 'rc=')[1].Split(' ')[0]
$hasRes = $last -match 'RESULT\s+\S+'
# trailing rounds without RESULT = silently broken rounds (the 19:00/19:02 shape)
$noRes = 0
for ($i = $rnd.Count - 1; $i -ge 0; $i--) { if ($rnd[$i] -match 'RESULT\s+\S+') { break }; $noRes++ }
$found = Test-Path -LiteralPath (Join-Path $WatchDir 'FOUND.txt')
$seen = Test-Path -LiteralPath (Join-Path $WatchDir 'SEEN.txt')
$busN = @(Get-ChildItem -LiteralPath $BusDir -File -ErrorAction SilentlyContinue).Count
$t = Get-ScheduledTask -TaskName 'BHARAT_device_watch' -ErrorAction SilentlyContinue
$ti = $null; if ($t) { $ti = Get-ScheduledTaskInfo -TaskName 'BHARAT_device_watch' }

$out += 'LOG ' + $Log + ' rounds=' + $rnd.Count + ' first=' + $rnd[0].Substring(0, 19) + ' last=' + $lastTs.ToString('HH:mm:ss')
$out += 'LAST rc=' + $lastRc + ' hasResult=' + $hasRes + ' age=' + $ageMin + 'min'
$out += 'TRAIL_NO_RESULT ' + $noRes
$out += 'FOUND ' + $found + ' SEEN ' + $seen + ' bus_files=' + $busN
if ($t) {
  $out += 'TASK state=' + $t.State + ' lastResult=' + $ti.LastTaskResult + ' lastRun=' + $ti.LastRunTime.ToString('HH:mm:ss') + ' next=' + $ti.NextRunTime.ToString('HH:mm') + ' missed=' + $ti.NumberOfMissedRuns
} else { $out += 'TASK MISSING'; $verdict = 'NOTASK' }

if ($ageMin -gt $StaleMin) { $verdict = 'STALE' }
elseif ($noRes -ge 2) { $verdict = 'DEAD' }
elseif ($t -and $ti.LastTaskResult -eq 1) { $verdict = 'ERRLAST' }
elseif ($found -and $busN -eq 0) { $verdict = 'BUSMISSING' }   # terminal verdict recorded but never published
$out += 'VERDICT=' + $verdict
$out | ForEach-Object { Write-Output $_ }
switch ($verdict) { 'OK' { exit 0 } 'NOLOG' { exit 3 } 'NOROUND' { exit 3 } 'NOTASK' { exit 4 } default { exit 5 } }
