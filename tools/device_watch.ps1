# device_watch.ps1 —— 真机上线即验收：轮询 device_find --auto，发现设备立刻跑 device_accept
# 用法:
#   pwsh -File D:\Tools\bharat\device_watch.ps1                 # 每 120s 一轮，最长 24h
#   pwsh -File D:\Tools\bharat\device_watch.ps1 -IntervalSec 60 -MaxRounds 1
#   pwsh -File D:\Tools\bharat\device_watch.ps1 -Adb D:\Tools\bharat\fakeadb.cmd -AcceptCmd <stub>
#   pwsh -File D:\Tools\bharat\device_watch.ps1 -DoneFile D:\DoubaoBus\done\<cid>.md   # 终态自动追加回执
# 退出码: 0 设备已验收 PASS / 4 发现设备但验收未过(CDP) / 3 轮次用完仍未发现 / 5 设备在线但 adb 未授权 / 2 参数或路径错误
param(
  [string]$Adb = 'D:\Tools\platform-tools\adb.exe',
  [int]$IntervalSec = 120,
  [int]$MaxRounds = 720,
  [string]$FindScript = 'D:\Tools\bharat\device_find.py',
  [string]$AcceptScript = 'D:\Tools\bharat\device_accept.py',
  [string]$AcceptCmd = '',
  [string]$AcceptArgs = '--probe --base https://jk150531.github.io/bharat-map/',
  [string]$LogDir = 'D:\Tools\bharat',
  [string]$DoneFile = ''
)
$ErrorActionPreference = 'Stop'
if(-not (Test-Path -LiteralPath $FindScript)){ "ERR find-script missing: $FindScript"; exit 2 }
if(-not (Test-Path -LiteralPath $Adb) -and $Adb -notmatch '^[a-zA-Z]:'){ "ERR adb missing: $Adb"; exit 2 }
if($AcceptCmd -and -not (Test-Path -LiteralPath $AcceptCmd)){ "ERR accept-cmd missing: $AcceptCmd"; exit 2 }
if($DoneFile -and -not (Test-Path -LiteralPath $DoneFile)){ "ERR done-file missing: $DoneFile"; exit 2 }

$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$watchLog = Join-Path $LogDir "device_watch_$stamp.log"
$script:doneWritten = $false
function Say($m){ $line = "{0} {1}" -f (Get-Date -Format 'HH:mm:ss'), $m; $line | Tee-Object -FilePath $watchLog -Append | Out-Null; Write-Output $line }
function WriteDone($status, $msg){
  if(-not $DoneFile){ return }
  if($script:doneWritten){ return }
  $script:doneWritten = $true
  $line = "{0}|{1}|{2}|{3}" -f (Get-Date -Format 'HH:mm'), $msg, $watchLog, $status
  $t = [IO.File]::ReadAllText($DoneFile, [Text.Encoding]::UTF8)
  if($t.Length -gt 0 -and -not $t.EndsWith("`n")){ $t += "`r`n" }
  [IO.File]::WriteAllText($DoneFile, $t + $line + "`r`n", (New-Object Text.UTF8Encoding($false)))
  Say "DONE-APPENDED $DoneFile"
}

Say "WATCH start adb=$Adb interval=${IntervalSec}s max=$MaxRounds find=$FindScript accept=$AcceptScript done=$DoneFile"

for($i=1; $i -le $MaxRounds; $i++){
  $findLog = Join-Path $LogDir ("device_find_watch_{0}_r{1}.log" -f $stamp,$i)
  $out = & python $FindScript --adb $Adb --auto --out $findLog 2>&1
  $rc = $LASTEXITCODE
  $tail = ($out | Select-Object -Last 1)
  Say ("ROUND {0} find_rc={1} {2}" -f $i, $rc, $tail)

  if($rc -eq 0){
    Say "FOUND device -> accept"
    if($AcceptCmd){ & $AcceptCmd } else { & python $AcceptScript --adb $Adb $AcceptArgs.Split(' ') }
    $arc = $LASTEXITCODE
    Say ("ACCEPT rc={0} {1}" -f $arc, $(if($arc -eq 0){'PASS'}else{'FAIL'}))
    if($arc -eq 0){
      Say "RESULT PASS watchLog=$watchLog"
      WriteDone 'OK' ("真机上线并验收通过（device_watch 自动跑完型号闸+CDP+探针），PASS；日志 $watchLog")
      exit 0
    }
    Say "RESULT ACCEPT-FAIL watchLog=$watchLog"
    WriteDone 'BLOCKED' ("真机已发现但验收未过（device_accept rc=$arc，见日志 $watchLog），需人看 CDP/探针报错")
    exit 4
  }
  if($rc -eq 5){
    Say "UNAUTHORIZED（设备在线但 adb 未授权/offline）"
    Say "RESULT UNAUTHORIZED watchLog=$watchLog"
    WriteDone 'BLOCKED' ("真机已在线但 adb 未授权/offline，需平板端点『允许 USB 调试』后重跑 device_watch；日志 $watchLog")
    exit 5
  }
  if($rc -eq 2){
    Say "REJECT model-mismatch（端口上不是 nabu/21051182C，继续等）"
  }
  if($i -lt $MaxRounds){ Start-Sleep -Seconds $IntervalSec }
}
Say "RESULT NOT-FOUND rounds=$MaxRounds watchLog=$watchLog"
WriteDone 'BLOCKED' ("watcher $MaxRounds 轮（间隔 ${IntervalSec}s）仍未发现真机，全部网段 open5555=0；日志 $watchLog")
exit 3
