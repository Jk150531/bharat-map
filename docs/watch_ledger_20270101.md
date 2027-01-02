# 看门链整夜值守核账（2027-01-01 19:00 → 21:23，家机 JACKIE-HOME）

真机（小米平板5 nabu / 21051182C）缺字验收自 12-31 23:43 起 BLOCKED，家机计划任务 `BHARAT_device_watch`
每 5 分钟自动跑一轮。此前只核过单轮「能跑通」，没核过「连跑两小时有没有哑火/空转」。本轮核账。

## 数字（watch.log 114 行 / 9,383B）
| 项 | 值 |
| --- | --- |
| 跨度 | 19:00:53 → 21:23:52，**143 分钟** |
| 轮次 | **38 轮**（38 个 `== watch start`、38 个 `ROUND`、38 个 `END`，三数相等 → 无中途被杀的半截轮） |
| rc 分布 | rc=3 **×36**、rc=1 ×1、rc 空 ×1 |
| 末轮 | 21:23:52 `rc=3 RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0` |
| 终态标记 | `FOUND.txt` 不存在、`SEEN.txt` 不存在 |
| 总线出口 | `D:\DoubaoBus\device` **0 文件** |
| `find_*.log` | 36 个 |
| 计划任务 | state=Ready、LastTaskResult=**3**、missed=**0**、next=21:28 |

## 两轮异常（历史，不是现行故障）
- `19:00:53 ROUND 1 rc=` （空）→ 紧随 `19:00:53 END 1 轮仍 NO-DEVICE`
- `19:02:06 ROUND 1 rc=1` → 随之 `END`

两轮都在 **19:03:20 之后消失**，此后 36/36 全为 `rc=3` 且每轮都带完整 `RESULT … cidr=… direct=… mdns=… open5555=… transparent=…`。
对应 12-31 23:43 那次踩的坑：ps1 无 BOM 时 powershell.exe 5.1 静默失败、无日志无 RESULT。加 BOM 重注册后不复现。
**口径**：`rc=1` 与 `rc=`（空）不在文档语义（0/3/4/5/6/7）里，只有这两种形态都是「跑完但没有 RESULT 行」，因此新判据按「**尾部连续 ≥2 轮无 RESULT**」判哑火，不按具体 rc 值判。

## 新判据脚本（可复算，不靠肉眼读日志）
`D:\Tools\bharat\watch_health.ps1`（仓库副本 `tools/watch_health.ps1`），一次调用出 5 行：

```
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\watch_health.ps1
LOG … rounds=38 first=2027-01-01T19:00:53 last=21:23:52
LAST rc=3 hasResult=True age=2.5min
TRAIL_NO_RESULT 0
FOUND False SEEN False bus_files=0
TASK state=Ready lastResult=3 lastRun=21:23:28 next=21:28 missed=0
VERDICT=OK
```
判据与退出码：`OK`=0（age≤`-StaleMin` 12 分钟、尾部无 RESULT 轮 <2、任务 LastTaskResult≠1）、`STALE`=5（age>12 分钟，说明 5 分钟节拍断了）、`DEAD`=5（尾部连续 ≥2 轮无 RESULT）、`ERRLAST`=5（LastTaskResult=1）、`BUSMISSING`=5（有 FOUND 但总线 0 文件＝判到终态却没回传）、`NOTASK`=4、`NOLOG`/`NOROUND`=3。

**负例已跑**（脚本必须能红，否则等于没判据）：
- 造 `ROUND rc=3 RESULT…` + `rc=1` + `rc=` 三条 → `VERDICT=DEAD rc=5`
- 造 40 分钟前的单轮 → `VERDICT=STALE rc=5`

## 结论
看门链**健康、无卡死、无空转、无残留终态**：143 分钟 38 轮、末轮距今 2.5 分钟、`TRAIL_NO_RESULT=0`、`missed=0`；
设备至今未进入家里 Wi-Fi（`direct=0 mdns=0 open5555=0 transparent=0`），所以 `FOUND/SEEN` 都不该存在、总线 0 文件是对的（不是漏回传）。
唯一待办仍是**设备到场**；到场后这套逻辑会自动开页→截图→读回→判→回传总线。
