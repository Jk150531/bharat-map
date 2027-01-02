# 家机在场检查：真机确实不在，且这次结论可信（2027-01-01 18:34）

上一条回执只把「搜索结论可信度」修在 python 那条链上（`tools/device_find.py` 加依赖闸 rc=4 / 透明网络闸 rc=6）。但那条链一直是在云主机上跑的——云主机没 adb、网络又是 NAT，本来就不该出结论。今天补的是**在正确的机器上出结论**。

## 家机实测（JACKIE-HOME，18:34:40）
脚本 `D:\Tools\bharat\device_find_home.ps1`（同 `tools/device_find_home.ps1`，随仓库留档）：
```
ADB D:\Tools\platform-tools\adb.exe
TRANSPARENT n=0 []                     ← 本网段不透传，扫描数可信
DIRECT                                 ← adb devices -l 无任何设备行
MDNS List of discovered mdns services  ← mDNS 无 _adb-tls-connect
SCAN 192.168.1.0/24 hosts=254 open5555=0 21.1s []   ← 无一台开 5555
RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0
```
退出码 **3**（NO-DEVICE）。

## 与云主机那次对照（这是关键差异）
| 机器 | adb | 透明网 | open5555 | 结论 |
|---|---|---|---|---|
| 云主机 vm | 无（路径是 `D:\…`） | 三址全通 | **254**（假） | 不算数，已 rc=6 拦掉 |
| 家机 HOME | 37.0.3 在 | 0 | **0**（真） | NO-DEVICE，可信 |

## 脚本体例（家机可复跑）
`powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_find_home.ps1 [-Cidr 192.168.1.0/24] [-Out 日志]`
退出码与 python 版对齐：0 FOUND / 3 NO-DEVICE / 4 DEP-MISSING / 5 UNAUTHORIZED / 6 BOGUS-SCAN；脚本内含透明网探针、adb devices、mdns、/24 并行 5555 扫描，找到就逐台 connect 并回 `ro.product.model/device/ro.build.version.release`。

## 结论
真机验收仍 BLOCKED，但现在这条 BLOCKED 是**家机 + 不透传网络 + 254 台零命中**得出的，不是云主机上的假阴性。平板只要连上家里 Wi-Fi 并把 `adb devices` 的调试授权点一次，重跑上面一行命令即可接手后续验收（`selfcheck.html` → RESULT 行 → `tools/selfcheck_judge.py`）。
