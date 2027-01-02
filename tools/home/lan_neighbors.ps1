$now=Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
$n=Get-NetNeighbor -AddressFamily IPv4 | Where-Object { $_.State -ne 'Unreachable' -and $_.LinkLayerAddress -match '^([0-9A-Fa-f]{2}-){5}[0-9A-Fa-f]{2}$' }
$xia=@('64-CC-2E','78-11-DC','0C-1D-AF','5C-02-14','50-8F-4C','20-82-C0','8C-BE-BE','34-80-0D','68-AB-BC','F0-B4-D2','28-6C-07','A4-50-46','9C-99-A0','C4-0F-A4','2C-F0-EE','FC-64-BA','94-87-7C','DC-44-6D')
$rows=@()
foreach($x in $n){
  $ip=$x.IPAddress
  if($ip -match '^(22[4-9]|23[0-9]|24[0-9]|25[0-5])\.'){ continue }
  if($x.LinkLayerAddress -eq 'FF-FF-FF-FF-FF-FF'){ continue }
  if($x.LinkLayerAddress -eq '00-00-00-00-00-00'){ continue }   # 零 MAC = 尚未收到 ARP 应答
  if($x.State -eq 'Incomplete'){ continue }                    # 扫网段后 Windows 会灌进 253 条 Incomplete
  $mac=$x.LinkLayerAddress.ToUpper(); $oui=$mac.Substring(0,8)
  $v = if($xia -contains $oui){'XIAOMI'} else {'unknown'}
  $name=''
  try { $name=(Resolve-DnsName -Name $ip -Type PTR -QuickTimeout -ErrorAction Stop | Select-Object -First 1 -ExpandProperty NameHost) } catch { $name='' }
  $rows += [pscustomobject]@{IP=$ip; MAC=$mac; State=$x.State; Vendor=$v; Name=$name}
}
"$now UNICAST_NEIGHBORS total=$($rows.Count) xiaomi=$(($rows|Where-Object Vendor -eq 'XIAOMI').Count)"
$rows | Sort-Object { [version]($_.IP) } | ForEach-Object { "  $($_.IP)`t$($_.MAC)`t$($_.State)`t$($_.Vendor)`t$($_.Name)" }
