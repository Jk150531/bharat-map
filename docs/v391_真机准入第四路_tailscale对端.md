# v391 真机准入：加第四路判据（Tailscale 对端）

日期 2027-01-01 11:36 · 对应回执 11:36

## 为什么要加这一路

此前判「为什么找不到平板」只有三条证据：双网段全扫 5555（254×2 全 0）、ARP 邻居（total=7 xiaomi=0）、单播互通（LAN_REACH ok=6/6，AP 隔离排除）。
这三条只能推出两种互斥解释：**平板不在本机 L2** 或 **无线调试没开**，两者在设备侧的处理动作完全不同（前者要改网络，后者只要在平板上点两下），但现有证据分不开。

Tailscale 这一路能把二者分开：若平板装了 TS，它不在同一 L2 也会以 100.x 出现，平台字段是 `android`。
- 出现 android 对端且 5555 通 → 「无线调试没开」被证伪，直接 `adb connect 100.x:5555` 走 over-tailscale。
- 出现 android 对端但 5555 不通 → 就是「无线调试没开」，设备侧开一下就成。
- 完全没有 android 对端 → 平板既不在 L2 也不在 TS，只剩「设备没接任何共享网络」，处理动作唯一：接同一 SSID 或装 TS。

## 实测（2027-01-01 11:35，家机 JACKIE-HOME）

```
11:35:17 POLL find_rc=3 RESULT NO-DEVICE nets=['100.112.218.0/24', '192.168.1.0/24'] per_net={"100.112.218.0/24": 0, "192.168.1.0/24": 0} open5555=0 mdns=0 direct=0
11:35:19 NEIGH total=7 xiaomi=0
11:35:20 LINK rc=0 total=7 ok=7 bad=0
11:35:26 DIAG reach_rc=0 LAN_REACH total=6 ok=5 fail=1 ISOLATION ruled-out
11:35:26 TS peers=3 android=0 open5555=0 ips=[]
11:35:26 RESULT NO-DEVICE
```

`tailscale status` 三端全为 Windows：`jackie-home`（本机）、`jackie`（单位机，offline 20h）、`xinnan`（offline 5d）。**没有 android 端**。

结论定档：平板不在这台机的任何共享网络里（既非 L2，也非 TS），不是「无线调试没开」——那种情况下 TS 也看不到它，但至少 ARP/邻居会有小米 OUI。所以设备侧只剩一个动作：**把平板接上 192.168.1.0/24 那个 SSID（或给它装 TS）**。

## 设备侧两分钟操作单（小米平板 5 / nabu / 21051182C）

1. 设置 → WLAN → 连到与家机同一个 SSID（家机网关 `9C-F8-B8-BD-E3-F8`，网段 192.168.1.0/24），确认 IP 是 192.168.1.x。
2. 设置 → 我的设备 → 全部参数 → 连点「MIUI 版本」7 次开开发者选项。
3. 设置 → 更多设置 → 开发者选项 → 打开「USB 调试」与「无线调试」；无线调试里「使用配对码配对设备」保持页面不退出。
4. 家机侧等下一轮计划任务（每 5 分钟）自动接住；想看即时结果跑：
   `pwsh -NoProfile -File D:\Tools\bharat\device_poll.ps1`，正常会从 `NO-DEVICE` 变成发现设备并跑 `device_accept --probe`。

备用路径（平板不方便连同一 WLAN 时）：平板装 Tailscale 登同一账号 → 下次轮询的 `TS` 行会变成 `android=1`，脚本自动 `adb connect` 后重跑 find。

## 代码改动

`tools/home/device_poll.ps1`：`find_rc==3` 分支在 `DIAG` 之后新增第三段——读 `tailscale status`，按空白切列取第 4 列匹配 `android` 的对端 IP，逐个 TCP 5555（800ms 超时），落一行
`TS peers=N android=N open5555=N ips=[...]`；若 `open5555>0` 则 `adb connect` 每个 IP 并重跑 `device_find`，把 `frc` 改写成新结果继续走验收。

5168 B / `ebca07ebb6c8` → **6420 B / `23f1ac1d41d1`**（家机 `D:\Tools\bharat\device_poll.ps1` 与仓库 `tools/home/device_poll.ps1` 字节一致）。

## 判失败线

- 只报 `NO-DEVICE` 不报 `TS` 行 → 本轮改动没生效或 TS 未装。
- `TS` 行出现但 `android=0` 却仍写「可能是无线调试没开」→ 结论与证据不符。

## 追加（11:42）：邻居 IP 定向连 + 「在网未开无线调试」定档

第四路解决了「不在任何共享网络」的定档，但还剩一个状态没人管：**平板已在网（ARP 有小米 OUI）而 5555 不通**——此前这种轮次照样只打 `NO-DEVICE`，人看不出该去平板开无线调试，每轮还得全段扫 254 台。

改法（`device_poll.ps1`）：
- `lan_neighbors.ps1` 的明细行按 TAB 切第 1 列取 IP，筛 `XIAOMI` 的行得到 `$xiaIps`；不再全段扫，直接用邻居 IP 定向 `adb connect <ip>:5555`。
- 落一行 `ADBSTATE in-net-no-adb xiaomi=N ips=[...] adb_ok=N`；`adb_ok>0` 就重跑 `device_find` 接管验收，`adb_ok=0` 则写一次 `BLOCKED` 回执（状态去重，同状态只写一次）。
- 新增 `-NeighSim "ip[;ip]"` 只注入小米邻居 IP、不依赖真机，用于自证这条分支。

自证（家机 11:41，`-NoDone -NeighSim 192.168.1.99`）：
```
11:41:11 SIM neigh_xiaomi=[192.168.1.99]
11:41:14 TS peers=3 android=0 open5555=0 ips=[]
11:41:35 ADBSTATE in-net-no-adb xiaomi=1 ips=[192.168.1.99] adb_ok=0
exit=3
```
注：adb 连一个不通的 IP 约 21s（11:41:14→11:41:35），5 分钟的计划任务扛得住，但别在同一轮对多个 IP 反复连。

脚本 6420 B / `23f1ac1d41d1` → **7855 B / `2ff6d26e296f`**（家机与 `tools/home/` 字节一致）。`adb_ok>0` 的正例分支本轮无真机，未实测（代码与已测的 TS 分支同构）。

## 追加（11:59）：修掉自家新分支的假阳性 + 三条分支全部实测

11:45 计划任务那一轮写了一条错的 BLOCKED 回执：`ip=2027-01-01 11:45:04 UNICAST_NEIGHBORS total=7 xiaomi=0`。
根因：抓小米 OUI 用的是 `-match '\bXIAOMI\b'`，而 PowerShell 的 `-match` 默认**大小写不敏感**，汇总行里的 `xiaomi=0` 被命中，整行按 TAB 切第一列就成了「IP」。**没设备的时候也判成「设备在网但无线调试没开」。**

修法（两道）：
1. 明细行按 TAB 切后，**第 4 列必须 `-ceq 'XIAOMI'`（大小写敏感）**，且第 1 列要匹配 `^\d+\.\d+\.\d+\.\d+$` 才算 IP。
2. `switch` 的 `3` 支路里 `Say 'RESULT NO-DEVICE' + exit 3` 改成 **只在 `$frc` 仍为 3 时执行**——原来它是无条件执行，定向连成功（`$frc` 改写成 0）后照样 exit 3，永远走不到验收。

另外把假 adb 扩了一条：`FAKE_STATE=none` 时 `devices` 输出空列表（`connect` 仍回 connected），专门用来造「连上了但 find 仍失败」。

三条分支实测（家机 11:58）：
```
# ① 无小米 OUI（真实网络）→ 不再假阳
11:58:13 NEIGH total=7 xiaomi=0
11:58:17 RESULT NO-DEVICE（只记日志，不写回执）   exit=3

# ② 定向连成功 + find 成功 → 直接进验收
11:58:21 POLL find_rc=0 RESULT PASS serial=FAKE5555 model=RMX5062 device=nabu android=12
11:58:26 POLL accept_rc=0 RESULT PASS serial=FAKE5555 model=21051182C/nabu port=9222 probe=on   exit=0

# ③ 定向连成功但 find 仍 3（FAKE_STATE=none）
11:58:47 ADBSTATE in-net-no-adb xiaomi=1 ips=[192.168.1.99] adb_ok=1
11:58:50 POLL find_rc=3 (via neigh-ip) RESULT NO-DEVICE ...   exit=3
```
④「连不上」分支 11:41 已测过（`adb_ok=0` → BLOCKED）。

状态机现在四条腿都有实测：`NO-DEVICE` / `IN-NET-NO-ADB`（连不上）/ `连上但 find 失败` / `PASS`。

`device_poll.ps1` 7855 B `2ff6d26e296f` → **8194 B / `c6bbc7f27562`**；`fakeadb.py` **1026 B / `e3141e2185a7`**。`device_poll.state` 已清空（11:45 那条假阳性把状态置成了 BLOCKED，不清会压掉下一次真 BLOCKED）。
