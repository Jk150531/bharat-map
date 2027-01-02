# 看门链 NO-DEVICE 也要在总线留痕 — 2027-01-02

## 一句话
`D:\DoubaoBus\device\` 一直是 **0 文件**：脚本里 `$busMd/$busJs` 只在 `Publish`（FOUND/RETRY/GIVEUP）里写，**NO-DEVICE 分支（`rc=3`，脚本末尾）只写日志就 exit 3**。外部（总管/别的会话）在总线上看不到「还在等设备」。本轮补上：每轮结束不论结论都覆盖写一份状态。

## 改动
`D:\Tools\bharat\device_watch_home.ps1`（12,796B / sha12 `99976b9dd4b7`，UTF-8 **BOM 已加**，备份 `device_watch_home.ps1.bak_0102_noDeviceBus`）
在 `if ($Rounds -gt 0 -and $i -ge $Rounds) { … exit 3 }` 之前插入：
- 从本轮日志取最后一条 `RESULT …` 行
- 覆盖写 `D:\DoubaoBus\device\bharat_device_status.md`：结论 NO-DEVICE / 时间 / 第几轮 / 日志末行 / 五路证据口径 / 日志路径 / 下一步
- 覆盖写 `bharat_device_status.json`：`verdict/round/rounds/at/lastline/log/next/host`
- 日志打一行 `BUS 写 NO-DEVICE 状态 -> …`

## 实测（真实路径：计划任务 SYSTEM + PowerShell 5.1）
`Start-ScheduledTask -TaskName 'BHARAT_device_watch'` → 45s 后：
```
State=Running LastResult=267009        ← 267009=任务还在跑，正常
bus dir: bharat_device_status.json 420B / bharat_device_status.md 682B   ← 之前 0 文件
log: 2027-01-02T04:01:28 ROUND 1 rc=3 RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0
     2027-01-02T04:01:28 BUS 写 NO-DEVICE 状态 -> D:\DoubaoBus\device\bharat_device_status.md
```
md 实读内容（节选）：
```
- 结论：NO-DEVICE（还没看到平板，仍未验收）
- 时间：2027-01-02T04:01:28
- 日志末行：RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0
- 下一步：把平板连家里 Wi-Fi(192.168.1.0/24) 或插 USB 后等下一轮；也可手动跑 usb_probe.ps1 -Adb 验证
```

## 口径
- 这份 md 是**覆盖写**，不追加；一旦判到 ACCEPT 会由 `Publish` 改写成带截图/结果行/尝试次数的详细版。
- 设备仍未到场：`direct=0 mdns=0 open5555=0 transparent=0`（五路全 0）。本改动只解决「状态看不见」，不解决设备不在场。
- 改 ps1 后必须重加 BOM，再验 `ReadAllBytes()[0..2]=239,187,191`（本机已验）。
