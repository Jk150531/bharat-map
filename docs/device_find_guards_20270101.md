# 设备发现脚本的两个假象闸（2027-01-01）

真机验收卡住的前提是「找不到设备」。今天在云主机上跑 `tools/device_find.py` 出了两种会误导人的输出，都已加闸。

## 假象1：没有 adb 也照扫，255 台全报 EXC
vm 上默认 `--adb D:\Tools\platform-tools\adb.exe` 不存在，旧版仍逐台 `adb connect`，打 254 行 `EXC [Errno 2] No such file or directory`，最后还给出 `open5555=254`。
**闸**：开跑先查 `os.path.isfile` / `shutil.which`，不在就 `RESULT DEP-MISSING adb=<path> host=<hostname> hint=…`，`VERDICT DEP-MISSING`，**rc=4**，不进入扫描。

## 假象2：本网段对任意地址都「连得上」
vm 的网络（NAT/代理）对 192.168.1.0/24 全部返回连接成功 → `open5555=254`，看起来像「半个网段都开了调试口」。
**闸**：先探 RFC 5737 保留地址 `192.0.2.1 / 198.51.100.1 / 203.0.113.1` 的 5555；只要有一个连上，说明本机网络对任意目标秒回成功，扫描数不可信 → `RESULT BOGUS-SCAN … transparent=[…]`，**rc=6**。

## 实测
- A 依赖缺失：`rc=4`，`RESULT DEP-MISSING adb=D:\Tools\platform-tools\adb.exe host=vefaas-…`。
- B 透明网络（`--adb /tmp/fakeadb` 空桩 + `--cidr 192.168.1.0/24`）：`NET TRANSPARENT probes_open=["192.0.2.1","198.51.100.1","203.0.113.1"]`，`RESULT BOGUS-SCAN … open5555=254`，`rc=6`。
- 反向不误伤：`--adb /tmp/fakeadb` 能过依赖闸继续走到扫描，说明闸只在真缺依赖时拦。
日志 `docs/device_find_guards_20270101.log`。

## 口径
设备发现必须在**与平板同网段、且装了 platform-tools 的那台机**（家机 JACKIE-HOME）上跑；`rc=4` / `rc=6` 都不代表「设备不在」，只代表「这台机跑出来的结论不算数」。
