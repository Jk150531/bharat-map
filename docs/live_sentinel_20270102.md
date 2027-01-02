# 线上哨兵（家机每 30 分钟自检）— 2027-01-02 09:5x

## 为什么要这一步
站点 v395 全链 PASS、36 条短链 2027-01-09 到期、真机验收 BLOCKED。三条都有日历动作，但**两次巡检之间没人看**：
Pages 边缘偶发 503（01-01~01-02 已踩 4 次）、aka 短链到期即 404/403、壳子还在但首包拉不到 → 用户侧表现就是白屏。
前几轮全是「人来了才量一次」，缺一个能自己跑的哨兵。

## 产物
- 家机 `D:\Tools\bharat\live_sentinel.ps1` —— **5,971B / sha256 前12 `5c8c6e084c8f` / 单 BOM / CRLF**
- 每轮覆盖 `D:\DoubaoBus\live\bharat_live_status.md`（11 行 / 628B）+ `.json`
- 只在坏时生成 `D:\DoubaoBus\alert\bharat_live_<ts>.md`（10 行 / 607B，不进 msgs 以免自激）
- 日志 `D:\Tools\bharat\watch\live_sentinel.log`
- 计划任务 `BHARAT_live_sentinel`：SYSTEM / `PT30M` / `MultipleInstances=IgnoreNew` / `ExecTimeLimit=PT5M` / 单轮 3s

## 判据
| 段 | 判据 | 失败含义 |
|---|---|---|
| 7 条 aka 短链 | GET 200 或 206 且字节>0（**HEAD 一律 404**，必须 GET；206=Range Partial） | 短链过期/限流 → 首包拉不到，冷启动白屏 |
| 3 个 Pages 页面 | http=200 且长度>20000（index 196,854B / fast 211,040B / selfcheck 25,556B） | Pages 边缘 503 或部署坏 → 直接打不开 |

出口：0 全绿 / 3 有 bad / 2 环境错。页面 503 单次不算数，**每页换 cb 重试 3 次，全败才判 bad**。

## 实测（三态）
- 正例：`SENTINEL 2027-01-02 09:55:22 verdict=OK links_ok=7 links_bad=0 pages_bad=0 index=200/196854B fast=200/211040B selfcheck=200/25556B`，rc=0，3s；7 链全 206，字节与台账一致（app 173,365B / boot 188,551B / relief_m 87,165B / relief 591,921B / relief_webp 53,280B / fast 211,040B / core 380,020B）。
- 负例（把 `app` 换成 `s/ZZZZNOTEXIST`，`-Urls` 指临时 json）：`verdict=BAD links_ok=6 bad=1`，`app=404/13B`，rc=3，生成告警卡 10 行 / 607B。
- 复原（`-Urls` 回默认）：rc=0，状态文件回 OK。
- 计划任务实跑：`Last=09:53:08 Result=0x0 Next=09:55:07 State=Ready`。

## 三个坑（都吃过）
1. **子探针不能带 `-Quiet`**：`link_probe.ps1 -Quiet` 不打印 `LINKS` 行，父脚本解析不到 → 判 `links_bad=99` 假红（首轮就这么红的，页面段却是好的）。父脚本自己控制静默即可。
2. **状态文件用 `Collections.Generic.List[string]` + `-join $nl`**，别用 `@(...)` 数组 + `-join "`r`n"`：后者在含中文长串时实测写出 1 行 595B（分隔符丢失），肉眼像「粘成一条」。`$nl=[Environment]::NewLine` 显式常量最稳。
3. 改 ps1 一律写回**单 BOM + CRLF**，改完核 `$b[0..2]=239,187,191`；`[Text.Encoding]::UTF8` 读进来会把 BOM 当首字符，必须先 `if($s[0] -eq [char]0xFEFF){$s=$s.Substring(1)}` 再拼接，否则双 BOM。

## 复跑
```
powershell -NoProfile -ExecutionPolicy Bypass -File D:\Tools\bharat\live_sentinel.ps1
Get-ScheduledTaskInfo -TaskName 'BHARAT_live_sentinel'      # Result=0x0 正常，0x3=有坏链/坏页
Get-Content D:\DoubaoBus\live\bharat_live_status.md -Encoding UTF8
Get-ChildItem D:\DoubaoBus\alert -Filter 'bharat_live_*.md' | Sort LastWriteTime | Select -Last 3
```

## 仓库副本对齐（10:0x）

家机权威版经 base64 逐字节过桥到 vm，`tools/home/live_sentinel.ps1` 从旧的 `2ea478549740` 换为家机版：
`5971B / sha256(12)=5c8c6e084c8f`，与家机 `D:\Tools\bharat\live_sentinel.ps1` **逐字节一致**（base64 单行传输 + `base64 -d`，不经文本编辑器，避免 BOM/CRLF 被改写）。

复算命令：
```
base64 -d /tmp/sentinel_5971.b64 > tools/home/live_sentinel.ps1
sha256sum tools/home/live_sentinel.ps1 | cut -c1-12   # 5c8c6e084c8f
```

## v2 生效验证（11:55:08 自然触发，非手动）

计划任务到点自己跑的新版，三条证据同时成立：

1. `Get-ScheduledTaskInfo -TaskName 'BHARAT_live_sentinel'` → `LastRunTime 11:55:08 / LastTaskResult 0x0 / NextRunTime 12:25:07`（触发间隔 30 分钟，上一轮 LastRun 还是旧版的 11:25:08）。
2. `D:\DoubaoBus\live\bharat_live_status.md` mtime `11:55:15`、**942B**（v1 版 628B），正文出现 v2 才有的两行：`- 期望版：v395 (bus:bharat_live_build)  实到：index=v395 fast=v395 selfcheck=n/a`，以及表格新增 `| 版本 | 页面 __BUILD 与 version.json == 期望版 | …（体量几乎不变，仅看 200+长度发现不了） |`。
3. 日志末行 `2027-01-02T11:55:15 SENTINEL 2027-01-02 11:55:09 verdict=OK links_ok=7 links_bad=0 pages_bad=0 stale=0 exp=v395 index=200/188975B/v395 fast=200/203001B/v395 selfcheck=200/25270B version.json=v395`。

**判据（三件必须同时成立）**：到点后 `LastRunTime` == 之前的 `NextRunTime`、`LastTaskResult=0x0`、且 `status.md` 里出现「期望版/实到」两行。
只盯 `LastTaskResult=0` 不行——v1 跑成功也是 0，会把「旧版还在跑」误判成「新版已生效」；而 942B vs 628B 的体积差就是最省事的旁证。

## 仓库副本 v2 对齐（12:0x）

家机 v2（9310B / `451cd2c9b8e3`）经 base64 过桥到 vm 后，长度一致但 sha12 是 `905ad22083b0`——**只差 1 个字符**：第 113 行「线上哨兵 ·」的中点被转录成 `»`（U+00B7 → U+00BB），两者都是 1 字符、行长同为 62，肉眼不可分。

定位与修法：家机按 `UTF8 解码 → 按 CRLF 切行 → 每行 UTF8 字节的 sha256 前 8 位 + 行长` 导出 148 行指纹，vm 侧同口径比 → 只有第 113 行不同；四个候选 `·/»/•/・` 长度全等，逐个算哈希，`· = feb479a4` 与家机一致，替换单字符即恢复逐字节同一。commit `b2c10c4`，镜像 `ec68db5`。
```
sha256sum tools/home/live_sentinel.ps1 | cut -c1-12   # 451cd2c9b8e3
```
教训：**字节数相等不等于传对**，隐蔽差异只在哈希里；跨机传文件优先走 `FileBatchUpload` → aka 短链 → 家机 `curl.exe -sL` + `Get-FileHash`，base64 只作反向兜底。

## v2 稳态确认（连续两轮自然触发，均 OK）

| 轮次 | LastRun | Result | status mtime | 结论 | 关键判据行 |
|---|---|---|---|---|---|
| 1 | 11:55:08 | 0x0 | 11:55:15 / 942B | OK | stale=0 exp=v395 index=v395 fast=v395 selfcheck=n/a |
| 2 | 12:25:08 | 0x0 | 12:25:16 / 942B | OK | stale=0 exp=v395 index=v395 fast=v395 selfcheck=n/a |

两轮间隔 30 分钟、`next` 一路 11:55:07 → 12:25:07 → 12:55:07 无跳格，说明 `BHARAT_live_sentinel`（PT30M / IgnoreNew / ExecLimit PT5M）在 v2 上节拍稳定；两轮 `links_ok=7 links_bad=0 pages_bad=0 stale=0`，7 条短链（app 206/173365B、boot 206/188551B、relief_m 206/87165B、relief 206/591921B、relief_webp 206/53280B、fast 206/211040B、core 206/380020B）全部仍在有效字节位置，未触到提前量。

**稳态定义（本线口径）**：新版脚本连续 ≥2 轮自然触发、Result=0x0、`status.md` 体积稳定在同一值（942B）且每轮都带「期望版/实到」两行 → 记「稳态」，之后不再逐轮核对，只在字节数或体积变化时报异。

## 缓存层（sw.js）同版核对（12:3x）

页面判据只覆盖 index/fast/version.json 三件，**Service Worker 的 CACHE 版本是另一层**：页面换成 v395、但用户的 SW 还锁在 v394 的 CACHE 上时，老用户二次打开看到的是旧外壳——肉眼与「页面 OK」完全同构，只有读 sw.js 才能分辨。本轮回读一次：

| 项 | 线上 | 本地仓库 | 结论 |
|---|---|---|---|
| sw.js 体积 | 3,732B | 3,732B | 同 |
| sw.js sha256(12) | `4203858a3f16` | `4203858a3f16` | **逐字节同版** |
| CACHE 名 | `bharat-v395-1` | `bharat-v395-1` | 同 |
| MIRC 名 | `bharat-v395-mir` | `bharat-v395-mir` | 同 |
| version.json | `{"build":"bharat395","date":"2027-01-02"}` | 同 | 同 |
| BUILDNO | — | `v395` | 同 |

结论：v395 这一版**缓存层与页面对齐，无 SW 错位**。核对命令（aka/Pages 都可能首击 503，必须带 `?cb=` 且重试）：
```
B=https://jk150531.github.io/bharat-map
curl -sL "$B/sw.js?cb=$RANDOM" -o /tmp/sw_live.js -w "%{http_code} %{size_download}\n"
sha256sum /tmp/sw_live.js | cut -c1-12      # 必须 == 本地 sw.js
grep -oE "bharat-v[0-9]+[-a-z0-9]*" /tmp/sw_live.js | sort -u
```

**实测坑（新增）**：`sw.js` 首击就吃过一次 **503**（body 91B，非 `size_download` 0，看起来「有响应」其实不是脚本）；同 URL 立刻重试即 `200 / 3,732B`。所以取 sw.js 必须按「200 且 size ≥ 3000」判成功，不能只看 HTTP 里出现过 200 或只看有字节数。

**未做（下一步候选）**：把 `sw.js` 的 CACHE 版本做成哨兵的第四条判据（期望 `bharat-v<BUILDNO>-1`）。现在这条只做了人工核对，哨兵还看不见它。

## sw 缓存层判据接入哨兵（v3，12:53）

人工核对只能抓一次，缓存层得进哨兵才算闭环。v3 在 `tools/home/live_sentinel.ps1` 加了第 4b 段：`sw.js` 取 3 次（`?cb=`），**按「200 且字符数 ≥2000」判成功**，再 `bharat-v(\d+)-1` 抓 CACHE 版本，与期望版不符判 STALE、取不到判 bad。`$bad` 公式变成 `linksBad+pgBad+swBad`；状态 md 多一行「缓存层」判据，结论行多 `sw_bad=`。

三道证明（缺一不算）：

| 证明 | 时间 | 结果 |
|---|---|---|
| 正例（真 LogDir + 临时 Out/Alert） | 12:53:15 | `verdict=OK links_ok=7 links_bad=0 pages_bad=0 sw_bad=0 stale=0`，`sw.js=2918B/CACHE=v395-1`，exit 0 |
| 负例 `-ExpectBuild v394` | 12:53:27 | `verdict=STALE stale=4`，`sw.js=2918B/CACHE=v395-1(STALE)`，三页也各标 STALE，exit 3，告警卡落盘 |
| 计划任务自然接起 | 12:55:08 | `LastRun 12:55:08 Result=0x0 next 13:25:07`；status **1,175B**（v2 是 942B）、mtime 12:55:15；log 末行 `verdict=OK … sw.js=2918B/CACHE=v395-1`；无新告警卡（最近仍是 11:35:08 的 STALE 负例） |

**两个新踩到的坑（都已被判据化解）**：
1. **`.Length` 是字符数不是字节**：v395 sw.js 文件 3,732B，`StreamReader.ReadToEnd().Length` 只有 **2,918**。门槛一开始写成 `>=3000` 直接把正常状态判 BAD（`sw.js=BAD(2918B)`）；改 2,000 字符才既过正例又挡得住 503 的 91B。
2. **字符串级替换会吞换行/把表格行塞进字符串**：`$t.Replace("\r\n$bad=…\r\n", …)` 尾部 CRLF 被吃掉 → 拼成 `$bad=…$verdict='OK'`（ParserError UnexpectedToken）；给 md 表格加行时把新行写进了上一个 `.Add('…')` 字符串内部（ParseInput 能过、运行才炸）。改法：补回 CRLF、拆成两次 `.Add()`，并**每次改完必跑 `[Parser]::ParseInput` + 实跑正负例**。

复用顺序（下次接判据照抄）：改 → `ParseInput` 持股 → 正例（临时 Out/Alert，别污染总线）→ 负例 `-ExpectBuild 上一版` → 等一个真实计划任务周期回读 `Result/status 体积/log 末行` → 上传 FileBatchUpload → vm `curl` 比 sha → 落仓库副本 + 镜像。

## 上线包「容错代码到底进没进」的判决法（13:1x）

自省 10–13 那条 33% 冷启动白屏的降级（`snapRecover` / `SNAP_LAST` / `LAST_OK_SNAP` / `sessionStorage[bharat:lastok]`）到底有没有进 v395 现役包，之前只有源码侧证据。本轮做了一次穿透核验，方法是：**先解 gz，再用「字符串字面量」当判据，不用标识符**。

| 项 | 值 | 结论 |
|---|---|---|
| aka `js/app.js?gz=1` | http=200，下载 173,365B，magic `1f8b` | 是 gzip 原始流，`--compressed` 不会解（响应头没 `Content-Encoding`） |
| gunzip 解压后 | **511,025B / sha12 `b6eb4e846b85`** | == 本地 `publish/js/app.js`（md5 `ab587da61de7cd067ed1fb6ac52238e6`）→ 首包与现役构建同版，不陈旧 |
| `snapRecover` / `SNAP_LAST` / `LAST_OK_SNAP` | live=0、publish=0、**源码=3/5/6** | **不能当判据**：terser 把标识符改名，源码有、线上包必然 0，用它判会得出「没进线上包」的假结论 |
| `bharat:lastok`（sessionStorage key，字符串常量） | live=**1**、publish=**1**、源码=**1** | 唯一穿透 minify 的判据 → 降级分支确实在 v395 现役包里 |
| 语句数（按 `;` 切） | 解压后 == publish | 除改名外未走样 |

**复用口径**：判「某段容错/兜底是否真的上线」，挑该段里的**字面量**（sessionStorage/localStorage key、报错文案、URL、CSS 类名、magic 值）做 grep；标识符一律不看。gz 资源要先 `gunzip -c` 再判，`wc -c` 拿到的是压缩后字节，直接比 511,025B 会永远不等。

## 补充：v395 上把「代码在」升级为「路径真跑过」（13:2x）

上一节证明了降级代码在现役包里，但代码在 ≠ 路径被执行。本轮直接跑既有脚本 `tools/inject503.py`（未改一行），在 **线上 v395** 冷启动全程拦 `data/snap/*.json`（含 `fb=1`）为 503 纯文本、两轮各命中 27 次：降级期 `pol=0 sites=12 geo=6 riv=7 panel=1 lastok=false stat{fail:5,recover:0,recPending:4}`，放通后 **4s** 恢复 `pol=16 sites=22 lastok=true recPending=0`，`pageerror=0`，`RESULT PASS` ×2。
关键新增判据：脚本里 `MEASURE` 顺带读 `window.__BUILD`，本轮读到 **v395** —— 这是「注入跑在了现役包上而不是缓存/旧包」的自证锚。以后任何注入类复现都要把这个值打进日志，否则分不清是 v395 还是 SW 缓存的旧外壳。
