# 两条看门链要不要合并 · 实测裁决（2027-01-02 10:21）

## 实测（同一分钟各跑一轮，都不带 -SkipIfFound）

| 链 | 任务名 | 周期 | 单轮耗时 | 出口 | 这一轮实际探的 |

|---|---|---|---|---|---|
| poll | `BharatDevicePoll` | PT5M | **10.0s** | rc=3 NO-DEVICE | `device_find.py --auto` → DIAG reach_rc=0 / LAN_REACH total=6 ok=6 / tailscale peers=3 android=0 open5555=0 |
| watch | `BHARAT_device_watch` | PT15M | **25.0s** | rc=3 NO-DEVICE | cidr=192.168.1.0/24 direct=0 **mdns=0** open5555=0 transparent=0 → 写 bus 心跳 `bharat_device_status.md` |

小时占空比：poll 12×10s=120s，watch 4×25s=100s，合计 **220s/h ≈ 6%**，两台机都不在乎这点开销。

## 裁决：**不合并**，改为职责切分（写死）

- **poll（5min，快通道，只认已配对通道）**：`adb devices` / tailscale peers / 同网段单播 LAN_REACH。设备插 USB 或已配对无线调试一上线就能 5 分钟内接住。**NO-DEVICE 不写回执**（脚本自己那句「只记日志，不写回执」是对的，别改成写）。
- **watch（15min，广播面 + 心跳）**：mDNS / 5555 全网段扫 / 发现后 uiautomator 读回四关验收 / **唯一写 bus 心跳的链**。
- 两者探的面不同（一个探「我知道的地址」，一个探「广播里喊话的设备」），合脚本只能二选一，合并等于丢掉一半覆盖面 —— 所以留两条，判据写死这一条：**心跳必须由 watch 写，快探必须由 poll 做，任何一方都不许接管对方的活**。

## 为什么不是「降到一条」
已踩过的坑：watch 循环挂机会在 8h 到点自死（`device_watch.ps1` 老版本）；poll 每次一轮、计划任务拉起，不吃会话存活。反过来 poll 没有 autoread 与心跳，watch 的 5555/mDNS 是 poll 不做的。互补关系，不是重复关系。

## 复跑命令
```
powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_poll.ps1 -NoDone
powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_watch_home.ps1 -Rounds 1 -IntervalSec 0
```
两边 rc=3 且日志末行 `RESULT NO-DEVICE` / `END 1 轮仍 NO-DEVICE` 即为正常无设备态。
