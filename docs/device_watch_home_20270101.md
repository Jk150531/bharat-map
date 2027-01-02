# device_watch_home.ps1 — 家机看门：平板一出现就自动接手验收（2027-01-01）

## 为什么要这个
12-31 23:43 起真机（小米平板 5 nabu / 21051182C）验收 BLOCKED，原因只有一条：**设备不在家里网内，没人盯着**。
上一波 `device_find_home.ps1` 只能「跑一次、出一次结论」（18:34 `RESULT NO-DEVICE` rc=3）。
这一波补的是"持续在场"：反复找机，一旦真找到就自动开自检页 + 抓一帧，把待办缩到只剩"平板端点复制结果"。

## 产物
- 家机 `D:\Tools\bharat\device_watch_home.ps1`（仓库副本 `tools/device_watch_home.ps1`，3444B / md5 `85d527aac91b`）
- 测试桩 `D:\Tools\bharat\stubadb\adb.cmd`（仓库副本 `tools/stubadb/adb.cmd`，635B / md5 `7d9723cb29f6`）
- 日志：`docs/device_watch_home_20270101_nowatch.log`（361B / `c244c84e143e`）、`docs/device_watch_home_20270101_found.log`（507B / `964482123ab4`）

## 用法
```powershell
# 一直看（Ctrl+C 停），每 5 分钟一轮
powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_watch_home.ps1
# 看 N 轮就收，用于自测
powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\device_watch_home.ps1 -Rounds 2 -IntervalSec 1 -OutDir D:\Tools\bharat\watch_a
```
退出码沿用 find 语义：0=FOUND并已接手 / 3=看板期满仍 NO-DEVICE / 4=DEP-MISSING / 5=UNAUTHORIZED / 6=BOGUS-SCAN（4/6 立即停，因为本机结论不算数）。

## 找到之后自动做什么
1. 从 find 日志里取 `RESULT FOUND serial=…`
2. `adb -s SER shell am start -a android.intent.action.VIEW -d <selfcheck URL> com.android.chrome`
3. 等 15s，`adb -s SER exec-out screencap -p` → `D:\Tools\bharat\watch\accept_<ts>_<serial>.png`
4. 日志写 TODO：平板端『复制结果』→ RESULT 行回传 → `tools/selfcheck_judge.py` 判 ACCEPT/REJECT

## 实测（两支，都带日志）
- **A 真实现状**：`-Rounds 2 -IntervalSec 1`，两轮均 `rc=3 RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0`（每轮约 25s，含 21s /24 扫描），末行 `END 2 轮仍 NO-DEVICE`，进程 rc=3。
- **B 桩 adb**（`-Adb D:\Tools\bharat\stubadb\adb.cmd`，不连任何真机）：`ROUND 1 rc=0 RESULT FOUND serial=21051182C model=2304FPN6DC device=nabu android=13` → `FOUND serial=… -> 打开自检页` → `SHOT …png bytes=9` → `TODO …`，进程 rc=0。证明 FOUND 分支（取 serial / 开页 / 截图 / 待办）真的跑通，不是纸面逻辑。

## 两个坑（都会让人以为脚本坏了）
1. **`.cmd` 桩必须是 CRLF + 无 BOM**。写成 LF 时 cmd.exe 会逐行错位解析，屏幕上蹦 `'_watch_home.ps1' is not recognized as an internal or external command` 一堆噪点（实测 7 行），但 rc 仍正确，很容易误判。
2. **截图不能用 PowerShell 的 `>` 重定向**：`& adb exec-out screencap -p > x.png` 会把二进制当文本编码，PNG 必坏（实测 bytes=0）。改成 `Diagnostics.Process` + `StandardOutput.BaseStream.CopyTo(FileStream)`；且 `-Adb` 指向 `.cmd/.bat` 时进程要经 `cmd /c` 起，直接 Process.Start 一个 .cmd 会 Win32Exception。
3. 桩的 `adb -s SER shell getprop X` 是**三个位**（`%3=shell`、`%4=getprop`、`%5=键名`），按 `%3=getprop` 写会一路落到 shell 分支，返回 `Starting: Intent …` 把 model/device/android 三个字段全污染成同一行。

## 结论
设备侧不再是"等人想起来看一眼"：家机开着看门脚本就会自捕获。真机一旦进网（家里 Wi-Fi 或 Tailscale），下一轮即出 `accept_*.png` 与待判定 RESULT 待办；判定仍走 `tools/selfcheck_judge.py`（四关：`RESULT PASS` 行首、total==3569、notdefJudge=1、notdefRefs 分子≥2）。

## 追加：真正跑起来（计划任务）+ 5.1 两个静默坑（2027-01-01 19:03）

看门脚本只存在不算数，必须由系统自己叫醒。已在 JACKIE-HOME 注册计划任务 `BHARAT_device_watch`：
`powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "D:\Tools\bharat\device_watch_home.ps1" -Rounds 1 -IntervalSec 300 -SkipIfFound`，触发器每 5 分钟一次、重复 30 天，`MultipleInstances IgnoreNew`、`ExecutionTimeLimit 10min`。

- **实测（真触发，非纸面）**：`Start-ScheduledTask` → 40s 后 `LastRun=19:02:56 Result=3`，`watch.log` 落 `ROUND 1 rc=3 RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0` + `END 1 轮仍 NO-DEVICE`，`find_190256.log` 296B 完整（TRANSPARENT n=0 / DIRECT 空 / SCAN 254 open5555=0 21.1s / RESULT NO-DEVICE）。`NextRun` 递增正常。
- **找到了就停**：`-SkipIfFound` + `FOUND.txt` 标记（serial/url/shot/at 四行）。桩测试：第一轮写标记并 rc=0，复跑同参数 `skip_rc=0` 且 `watch.log` 行数不变（5→5），不会每 5 分钟反复去开页面打扰平板。

### 坑4：计划任务跑的是 `powershell.exe`（5.1），不是 pwsh 7 —— 脚本必须存 **UTF-8 with BOM**
无 BOM 的 UTF-8 带中文注释，5.1 按 ANSI 读，`Result=1` 直接失败、连日志都没有（第一次 19:00 就是这样，`watch.log` 都没生成）。加 BOM 后立刻 `Result=3`。`device_find_home.ps1` 同样要加 BOM，否则被 `&` 调起时静默不执行、不写 find 日志（19:02 那次 `rc=` 为空、`find_*.log` 0 个，就是这个）。
**Edit/Write 工具改写会掉 BOM**，每次改完必须重存：`[IO.File]::WriteAllText($p, [IO.File]::ReadAllText($p,[Text.Encoding]::UTF8), (New-Object Text.UTF8Encoding($true)))`，改完立刻 `ReadAllBytes()[0..2]` 验 `239,187,191`。

### 坑5：5.1 下 `$LASTEXITCODE` 常为空，不能当判定源
`& $Find` 返回后 `$LASTEXITCODE` 为空 → `rc -eq 0` 永假，**FOUND 也会被判成 NO-DEVICE**（这是会漏掉真机的静默 bug）。改成解析 find 日志末行的 `RESULT (\S+)`，映射 `FOUND→0 / NO-DEVICE→3 / DEP-MISSING→4 / UNAUTHORIZED→5 / BOGUS-SCAN→6`，退出码只做兜底（空则 1）。桩 find（只写 `RESULT FOUND serial=21051182C…`）实测：`ROUND 1 rc=0` → 开页 → `SHOT …png bytes=9` → 写 `FOUND.txt`，`stub_rc=0`。

脚本现 `tools/device_watch_home.ps1` 4336B / sha12 `54f790b839cb`；`tools/device_find_home.ps1` 4253B / `fc71c15d2a93`；`tools/stubadb/fake_find.ps1` 164B / `a849a44bda09`；任务运行日志 `docs/device_watch_taskrun_20270101.log` 598B / `9eb8dd617060`。

## 再追加：任务改 SYSTEM + 开机触发器（2027-01-01 19:17）

上一版主体是 `Administrator / Interactive / Limited`——只在前台有人登录时跑，重启后没人登录就静默停摆，跟"设备随时可能进网"正好冲突。改成：

- 主体 `SYSTEM / ServiceAccount / RunLevel Highest`（`New-ScheduledTaskPrincipal -UserId SYSTEM -LogonType ServiceAccount -RunLevel Highest`，一次注册成功，不需要密码）；
- 触发器两个：既有的 `MSFT_TaskTimeTrigger`（每 5 分钟、重复 30 天）+ 新增 `MSFT_TaskBootTrigger`（开机跑一轮，补上 30 天窗口到期后的空档）；
- settings 不变：`AllowStartIfOnBatteries / DontStopIfGoingOnBatteries / StartWhenAvailable / MultipleInstances IgnoreNew / ExecutionTimeLimit 10min`。

**实测（SYSTEM 下真跑）**：`Start-ScheduledTask` → `last=19:17:27 result=3`，`watch.log` 落 `ROUND 1 rc=3 RESULT NO-DEVICE cidr=192.168.1.0/24 direct=0 mdns=0 open5555=0 transparent=0` + `END 1 轮仍 NO-DEVICE`，SYSTEM 还写出了 `find_191721.log` 296B（说明 SYSTEM 会话里 adb 起得来、/24 扫描照常 21.1s），`NextRun` 推到 19:18:26，单轮 19:17:21→19:17:45 = 24s。

两个判读要点：任务刚被触发时 `State=Running` 是正常态，不是异常；判成功看 `LastTaskResult=3`（NO-DEVICE 本身用非零码表达，属脚本语义而非故障）加上 `watch.log` 是否新增整轮三行。

## 5 · 自动读回结果（2027-01-01 19:40，commit `21c1ff1`）

此前 FOUND 之后仍要人点『复制结果』把 RESULT 行贴回来。现在 FOUND 分支自动做一遍 uiautomator dump：

1. `adb -s <ser> shell uiautomator dump /sdcard/bharat_ui.xml` + 等 2s + `adb pull` 到 `ui_<ser>.xml`（Chrome 页面正文进无障碍树，RESULT 行在某个 TextView 的 `text` 属性里）。
2. 正则 `RESULT\s+(PASS|FAIL)[^"<]*` 取该行；XML 属性值会在引号处截断，不能整行匹配。
3. 四关镜像判定（与 `tools/selfcheck_judge.py` 同义，因家机无 python、无 judge 副本）：`^RESULT PASS`、`total==-E`（默认 3569）、`notdefJudge=1`、`notdefRefs` 分子≥2。全过 → `AUTOREAD-JUDGE ACCEPT`，否则 `REJECT why=…`。
4. 落 `result_<ser>.txt`（原始行 + VERDICT + at）。权威判定仍在云主机 judge；家机这份只是镜像，用来当场收口。
5. dump 读不到 → `AUTOREAD none hint=…` + TODO 行，rc 仍 0，退回人工，回路不断。

桩测四例（`tools/stubadb/ui_fixture.xml` 当夹具，桩 adb 加 `uiautomator`/`pull` 两分支）：

| 夹具正文 | 判定 | result 文件 |
| --- | --- | --- |
| `RESULT PASS total=3569 notdefJudge=1 notdefRefs=3/6` | ACCEPT | 有 |
| `… total=3568 …` | REJECT why=total!=3569 | 有 |
| `… notdefRefs=1/6` | REJECT why=notdefRefs<2 | 有 |
| `RESULT FAIL total=3560 notdefJudge=1 notdefRefs=0/6` | REJECT why=not-pass,total!=3569,notdefRefs<2 | 有 |
| 正文「正在渲染…」无 RESULT | AUTOREAD none | 无 |

改动后重加 BOM 并 `Start-ScheduledTask` 真跑一轮：`last=19:36:59 result=3`、`watch.log` 新增整轮（`ROUND 1 rc=3 RESULT NO-DEVICE` + `END`）、单轮 19:37:00→19:37:24 = 24s，NO-DEVICE 路径未被破坏。

## 6 · 判定改成与 judge 同义，修掉一处会误放行漏字的口子（2027-01-01 19:56）

第 5 节那版镜像只查了 PASS/total/notdefJudge/notdefRefs 四项，**没查 `tofu`/`blank`，也没要求字段齐**。页面真实输出行是：

```
RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6 vp=1280x800 dsf=2
```

照上一版，`RESULT PASS tofu=3 blank=2 …` 这种**页面自己都判定有漏字**的行也会被判 ACCEPT —— 等于把最关键的漏字证据放过去了。这是真缺口，已改。

现在镜像与 `tools/selfcheck_judge.py` 逐条同义：行首 PASS/FAIL → `tofu`/`blank`/`total`/`notdefJudge`/`notdefRefs` 五字段必须齐（缺哪个报哪个）→ `tofu==0 且 blank==0` → `total==E`(3569) → `notdefJudge==1` → `notdefRefs` 分子≥2（分母不参与）。取不到字段就 REJECT，不做兜底放行。

另修抽取方式：页面 `#res` 的 innerHTML 是 `span(RESULT PASS)` + 若干文本节点，dump 成 XML 后可能被拆到多个 `text=` 属性里。改为按文档顺序取所有 `text="…"` 用空格拼接，再从中截 `RESULT (PASS|FAIL)…`，并在遇到『复制结果』按钮文案或 240 字符处截断。

对照证据：`docs/device_watch_autoread_parity_20270101.log` —— 同一批 9 行文本，云主机 judge 与家机镜像逐条同判，0 处不一致（C1 ACCEPT；C2 tofu/blank 非零、C3 缺 blank、C4 total 不符、C5 refs=1、C6 缺 refs、C7 页给 FAIL 全部 REJECT；C8 拆节点仍 ACCEPT；C9 无 RESULT 行 → judge rc=2 / 家机 AUTOREAD none）。

改动后重加 BOM（7650B / md5 `5dd23ea3fa3d87ee076e060238e5b660`）并真跑一轮计划任务：`last=19:54:04 result=3`、`watch.log` 新增 `ROUND 1 rc=3 RESULT NO-DEVICE` + `END`，NO-DEVICE 路径未受影响。

## 7 · 收口状态机：只有 ACCEPT 才算收，否则下一轮接着读（2027-01-01 20:15）

上一版有个慢性浪费：FOUND 一走到就无条件写 `FOUND.txt`，`-SkipIfFound` 之后**永远不再看那台机器**。可平板刚开机时页面常常还没渲染完，第一轮 `AUTOREAD none` 就把机会用掉了 —— 明明后面几轮很可能读到，却被自己的停止标记挡住，最后退回人工。

改成按"是否拿到 ACCEPT"收口：

| 判到的结果 | 写入 | 退出码 | 下一轮 |
| --- | --- | --- | --- |
| ACCEPT | `FOUND.txt`（serial/url/shot/verdict=ACCEPT/attempts/at） | 0 | `-SkipIfFound` 跳过，不再打扰平板 |
| none 或 REJECT，且 attempts < `-MaxTries`(默认 6) | `SEEN.txt`（serial/attempts/lastverdict/at） | 7 | 重开页面再读一遍 |
| 试满 MaxTries 仍未得 ACCEPT | `FOUND.txt`（verdict=NONE，attempts=MaxTries） | 0 | 跳过，回人工回路 |

`SEEN.txt` 存在时只表示"见过但没判过"，不阻止重试；只有 `FOUND.txt` 才触发跳过。退出码 7 是新的"见过但未收口"，与 3(NO-DEVICE)/4/5/6 区分开，任务历史里一眼能看出来还在试。

三条场景桩测（`-SkipIfFound` + 桩 adb，同一 OutDir 连跑多轮，`ui_fixture.xml` 每轮换内容）：

- A 未渲染两轮后成功：`RETRY 1/6` → `RETRY 2/6` → `CLOSE ACCEPT attempts=3`，FOUND.txt 里 `verdict=ACCEPT / attempts=3`。
- B 一直读不到、`-MaxTries 2`：`RETRY 1/2` → `GIVEUP 试满 2 次…`，FOUND.txt 里 `verdict=NONE / attempts=2`，第三轮跳过。
- C 首轮就 ACCEPT：`CLOSE ACCEPT attempts=1`，第二轮跳过。

跳过判据不看日志行数（日志行会被旧行干扰），看**文件增量**：三个目录再各跑一轮，`watch.log` 行数与 `find_*.log` 个数全部 0 变化，rc 均 0 —— 确实没去碰平板。

真跑计划任务（真机仍不在场）：`last=20:11:29 result=3`、`watch.log` 新增 `ROUND 1 rc=3 RESULT NO-DEVICE` + `END`，且 `watch\FOUND.txt` / `SEEN.txt` 都不存在 —— NO-DEVICE 路径未受影响。

## 8 · 判完的结果回传总线（2027-01-01 20:18）

到第 7 节为止，脚本已经能自己发现、自己开页、自己读回、自己判、判不过重试——但结论只落在 `D:\Tools\bharat\watch\` 里：`FOUND.txt`、`watch.log`、`accept_*.png`、`result_<serial>.txt`。也就是说「机器判完了」这件事，除了人跑去翻日志，没有任何出口；云主机和单位机连看都看不到。

补一个出口：任何一次收口结论同时写进总线目录 `D:\DoubaoBus\device\`。

| 产物 | 内容 |
| --- | --- |
| `bharat_device_status.md` | 7 行给人看：结论 / 设备 / 第几轮·attempts / 时间 / 截图路径 / 结果行路径 |
| `bharat_device_status.json` | 同内容机读版（verdict/serial/attempts/round/at/shot/result/url/host） |
| `accept_*.png`、`result_<serial>.txt` | **只在终态**（ACCEPT / GIVEUP）时拷进来，RETRY 不拷，避免总线堆六张废图 |

三条分支各写什么：

- ACCEPT → `verdict=ACCEPT` + 拷截图与结果行，rc 0；
- RETRY → `verdict=RETRY <why>`，截图字段指向本机 `watch` 原路径（不拷），rc 7；
- GIVEUP → `verdict=GIVEUP` + 拷截图与结果行，rc 0。

NO-DEVICE / 环境不合格（3/4/5/6）走不到这里，总线目录会被建出来但一个文件都不写 —— 这条要单独验，否则"总线里多了个空目录"会被误读成"设备来过了"。

桩测（各自独立 OutDir 与 Bus）：

- S1 首轮 ACCEPT：rc=0；总线拿到 4 个文件（`bharat_device_status.md` 315B、`.json` 386B、`accept_…_21051182C.png` 9B、`result_21051182C.txt` 145B），md 首行是标题、六条字段齐。
- S2 页面自判 `tofu=3 blank=2` + `-MaxTries 1`：rc=0、`verdict=GIVEUP`、`attempts=1`，截图与结果行同样拷进总线。

真跑（真机仍不在场）：`rc=3`、25s，`watch.log` 新增 `ROUND 1 rc=3 … NO-DEVICE` + `END`；`D:\DoubaoBus\device\` 建出来了但`文件数=0` —— 无设备不会往总线写假结论。

改完照例重加 BOM（`efbbbf`）再跑，否则计划任务里 powershell.exe 5.1 会静默失败。
