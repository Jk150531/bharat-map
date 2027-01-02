# usb_probe.ps1 - 真机准入第五路：USB 枚举（把「没插线」与「插了但驱动/adb 不认」分开）
# 之前只查了三路：adb devices、无线 5555、tailscale 对端。三路全阴只能说明「没连网/没开无线调试」，
# 分不出「根本没插线」还是「插了但 Windows 没装 ADB 驱动」（后者 PnP 里有设备、adb devices 却是空表）。
# 用法: powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\usb_probe.ps1 [-Adb D:\Tools\platform-tools\adb.exe] [-SimVid 2717] [-Log 路径]
param(
  [string]$Adb = 'D:\Tools\platform-tools\adb.exe',
  [string]$Log = '',
  [string[]]$SimVid = @()      # 负例注入：假装枚举到这个 VID 的一台设备
)
$ErrorActionPreference = 'Continue'
$out = New-Object System.Collections.ArrayList

# 已知安卓厂商 VID：2717 小米/Redmi, 18D1 Google(含 ADB 复合), 2207 Rockchip, 2A70/04E8 Samsung, 12D1 Huawei, 22D9 OPPO, 2D95 vivo, 0E8D MediaTek
$ANDROID_VID = @{ '2717' = 'Xiaomi'; '18D1' = 'Google/ADB'; '2207' = 'Rockchip'; '04E8' = 'Samsung';
                  '12D1' = 'Huawei'; '22D9' = 'OPPO'; '2D95' = 'vivo'; '0E8D' = 'MediaTek'; '2A70' = 'OnePlus' }
# adb 复合设备的接口类名（装好驱动才有）
$ADB_IFACE = 'AndroidUsbDeviceClass|ADB Interface|Android Composite ADB|Android ADB Interface'

$usb = @(Get-PnpDevice -PresentOnly -ErrorAction SilentlyContinue | Where-Object { $_.InstanceId -match '^USB\\VID_' })
$vidCount = @{}
$adbIface = @()
$mtp = @()
foreach ($d in $usb) {
  $m = [regex]::Match($d.InstanceId, 'VID_([0-9A-Fa-f]{4})')
  if ($m.Success) { $v = $m.Groups[1].Value.ToUpper(); if (-not $vidCount.ContainsKey($v)) { $vidCount[$v] = 0 }; $vidCount[$v]++ }
  if (($d.FriendlyName + ' ' + $d.Class) -match $ADB_IFACE) { $adbIface += ($d.FriendlyName + ' [' + $v + ']') }
  if (($d.FriendlyName + ' ' + $d.Class) -match 'MTP|Portable Device|WPD') { $mtp += $d.FriendlyName }
}
foreach ($sv in $SimVid) { $v = $sv.ToUpper(); if (-not $vidCount.ContainsKey($v)) { $vidCount[$v] = 0 }; $vidCount[$v]++ }

$androidVids = @($vidCount.Keys | Where-Object { $ANDROID_VID.ContainsKey($_) })
[void]$out.Add('USB total=' + $usb.Count + ' vids=' + (($vidCount.Keys | Sort-Object) -join ','))
[void]$out.Add('ANDROID_VID ' + $(if ($androidVids.Count) { ($androidVids | ForEach-Object { $_ + '(' + $ANDROID_VID[$_] + ')x' + $vidCount[$_] }) -join ',' } else { 'none' }))
[void]$out.Add('ADB_IFACE ' + $(if ($adbIface.Count) { $adbIface -join ' | ' } else { 'none' }))
[void]$out.Add('MTP ' + $(if ($mtp.Count) { $mtp -join ' | ' } else { 'none' }))

$devLine = ''; $devOk = 0
if (Test-Path -LiteralPath $Adb) {
  $devLine = (& $Adb devices 2>&1 | Out-String).Trim() -replace "`r`n", ' / '
  $devOk = @((& $Adb devices 2>&1) | Where-Object { $_ -match '\tdevice$' }).Count
  [void]$out.Add('ADB ' + $Adb + ' state=' + $(if ($devLine -match 'device$|\tdevice') { 'HAS-DEVICE' } else { 'EMPTY' }) + ' devices=' + $devOk)
  [void]$out.Add('ADB_RAW ' + $devLine)
} else {
  [void]$out.Add('ADB MISSING ' + $Adb)
}

if ($adbIface.Count -gt 0 -or $devOk -gt 0) { $verdict = 'ADB-PRESENT' }
elseif ($androidVids.Count -gt 0) { $verdict = 'ANDROID-NO-ADB' }   # 插上了但驱动/授权没到位，adb devices 才会空
elseif ($usb.Count -gt 0) { $verdict = 'NO-ANDROID-USB' }           # 有 USB 设备但没一个是安卓厂商 VID = 平板物理上没插
else { $verdict = 'NO-USB' }
[void]$out.Add('VERDICT=' + $verdict + ' ts=' + (Get-Date -Format 'yyyy-MM-ddTHH:mm:ss'))

if ($Log) { $out | ForEach-Object { $_ } | Out-File -LiteralPath $Log -Append -Encoding UTF8 }
$out | ForEach-Object { Write-Output $_ }
switch ($verdict) { 'ADB-PRESENT' { exit 0 } 'ANDROID-NO-ADB' { exit 5 } 'NO-ANDROID-USB' { exit 3 } 'NO-USB' { exit 3 } }
