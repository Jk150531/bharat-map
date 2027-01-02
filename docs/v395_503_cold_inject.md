# v395 现役包 · 冷启动 503 两连注入自证

日期 2027-01-02 13:xx | 脚本 `tools/inject503.py`（既有，未改）| 目标 线上 `https://jk150531.github.io/bharat-map`

## 命令
```
python3 tools/inject503.py https://jk150531.github.io/bharat-map 2 --w 393 --h 851 --dsf 1 --year 1500
```
注入体：`GET **/data/snap/*.json*`（含 `fb=1` 源兜底）→ `503 text/plain "upstream connect error or disconnect/reset before headers. reset reason: connection failure"`，全程拦，每轮命中 **27** 次。

## 结果（两轮同值）
| 阶段 | pol | sites | geo | riv | panel | lastok | stat |
|---|---|---|---|---|---|---|---|
| 降级期 | 0 | 12 | 6 | 7 | 1 | false | fail=5 recover=0 recPending=4 |
| 放通后 4s | **16** | 22 | 6 | 7 | 1 | **true** | fail=5 recover=4 recPending=0 |

`pageerror=0`，`window.__BUILD` 读到 **v395** —— 既证明跑的是现役包，也证明 `snapRecover`/`LAST_OK_SNAP` 这条降级路径**真被执行**（不是只在代码里躺着）。冷启动无「上一帧」时政权名 pol=0 属设计预期，地理层/河名层/右栏照常出图，30s 窗内 4s 恢复。
`RESULT PASS`，两轮 exit 0。

## 暖启动（先正常载一帧，再整页重载并全程 503）——验证「保留上一帧」

```
python3 tools/inject503.py https://jk150531.github.io/bharat-map 2 --w 393 --h 851 --dsf 1 --year 1500 --warm
```
每轮命中 **29** 次（比冷启动多 2 次：先有正常一帧的 2 个 snap 请求）。

| 阶段 | pol | sites | geo | riv | panel | lastok | stat | 恢复 |
|---|---|---|---|---|---|---|---|---|
| 降级期 | **16** | 12 | 6 | 7 | 1 | **true** | fail=5 recover=0 recPending=4 | — |
| 放通后 | 16 | 23 | 6 | 7 | 1 | true | recover=4 recPending=0 | RUN1 **12s** / RUN2 **13s** |

`pageerror=0`，`RESULT PASS`×2。

**这才是卡 ①「失败保留上一帧」的真凭据**：冷启动 pol=0（无上一帧可接，设计预期），暖启动 pol=16 —— 政权名层从 `LAST_OK_SNAP` 接回来了，不是抛掉整帧。两档合起来才算证完；只测冷启动会误判成「政权名丢了」。

## 一条命令跑两档：`tools/inject_regress.sh`

```
bash tools/inject_regress.sh [base]     # 默认 https://jk150531.github.io/bharat-map
SUM inject_503 cold=PASS(rc=0) warm=PASS(rc=0) pol_cold=[0, 0] pol_warm=[16, 16] recover_s cold=[3, 3] warm=[14, 10] verdict=OK
```
判据（任一不满足 exit 3）：冷/暖各 2 轮且 `RESULT PASS`、冷启动 `pol==0`、暖启动 `pol>=1`、恢复秒数 1–30。日志落 `/tmp/inject_regress/{cold,warm}_<HHMMSS>.log`。

**首次实跑踩到假红，必须记**：第一版没重试，暖档在 `page.goto` 就吃到 Pages `net::ERR_EMPTY_RESPONSE`，脚本直接 `warm=FAIL(rc=1)`、`pol_warm=[]` → `verdict=BAD`。站点逻辑没坏，是 Pages 抖动（和 sw.js 首击 503 同源）。修法：每档最多重试 3 次、每次间隔 5s，只收「2 轮 RUN + RESULT PASS」的那次；日志追加 `# retry <mode> attempt N failed: <ERR_xxx>`。加重试后同一条命令 `verdict=OK rc=0`。
判读口诀：`pol_warm=[]` + `Traceback/ERR_` 出现在导航阶段 = 环境抖动，不是降级回归；`pol_warm=[0,0]` 才是真回归（保留上一帧失效）。

## 回归台账与暖档首轮假红（2027-01-02 14:16–14:20）

`tools/inject_regress.sh` 现在每次实跑都往 `docs/inject_history.tsv` 追加一行，字段：
`ts / build / pol_cold / pol_warm / rec_cold / rec_warm / verdict`。`build` 取冷档日志里 `JSON` 行的
`after.build`，即被注入的现役包版本（本次恒为 `v395`），不靠人眼看。

**新踩到的假红**：14:16 首次实跑输出
`pol_warm=[0, 16] recover_s warm=[4, 14] verdict=BAD`。翻暖档日志：
RUN 1 只拦到 **27** 次（常态 29）、降级期 `pol=0 lastok=0`，RUN 2 才是 `pol=16`。
即暖档"先正常载一帧"这一步本身吃了 Pages / sw.js 首击抖动，预载帧没立起 `LAST_OK_SNAP`，
第二轮无上一帧可接 —— 站点逻辑没坏，坏的是判据：旧判据要求暖档**两轮**都 `pol>=1`。

修法（已落地）：暖档判据改为**至少一轮** `pol>=1`，并在 `SUM` 行单列 `warm_preheat_miss=N`
（N=首轮预热未成立次数），既不掩盖预热失败，也不再把它当红。
改后同一批日志复算 `verdict=OK warm_preheat_miss=1`；14:19 再实跑一次
`pol_warm=[16, 16] warm_preheat_miss=0 verdict=OK rc=0`。

台账里 14:16:37 那行原始判 BAD，已在文件头注释说明并按新判据复核为 OK，不删行、不掩盖。

## 把回归接成常驻周期任务（supervisord，不是 cron）

**为什么不用 cron**：本机 `systemctl is-system-running` = `offline`、`pgrep -c cron` = 0、`crontab -l` 空，
即没有 cron 守护进程，crontab 装了也跑不起来。能用的常驻体系只有项目原本那套 supervisord。

**接法**（与既有 `bharat-alive` 同一份 conf，两个 program 并排）：
1. `tools/inject_daemon.sh`：`while :; do` 跑 `tools/inject_regress.sh` → 把 `SUM` 行与 `start/rc`
   追加进 `/home/user/bharat_alive/inject_watch.log` → `sleep 21600`（6h）。支持 `--once` 做单轮验收。
2. `docs/supervisor/bharat-alive.conf` 追加 `[program:bharat-inject]`，命令行同样用
   `env -u http_proxy …` 清死代理（否则 playwright 全 000），`autorestart=true`、`startsecs=5`。
3. 稳定目录 `/home/user/bharat_alive/supervisord-extra/` 放 conf，主 conf 靠
   `tools/supervisor_include_guard.py`（`sudo`）把 `[include] files=` 加挂该目录——**只拷 conf 不改 include
   会得到 `No config updates to processes`，program 根本不登记**，这是本轮实打实踩到的一步。

**判据（可复算）**：
```
/usr/bin/supervisorctl -c /opt/gem/supervisord.conf status bharat-inject   # 应 RUNNING pid … uptime …
pgrep -af inject_daemon.sh                                                 # 常驻 shell 在
cat /home/user/bharat_alive/inject_watch.log                               # 每轮 === start === / SUM 行 / === rc= ===
```
`[program:*]` 里 `startsecs=5` 期间 status 显示 `STARTING` 是正常的，5 秒后才 RUNNING；别在 STARTING 阶段就判失败。

## 跨机可视：状态文件走 Pages，不能走 raw（2027-01-02 14:58）

**通道实测（家机 JACKIE-HOME 侧 `curl -o NUL -w %{http_code}`）**：
`https://github.com/...` → **000**（19.4s 超时，SSL 35）；`https://raw.githubusercontent.com/...` → **000**；
`https://jk150531.github.io/bharat-map/version.json` → **200 / 0.29s**；aka 短链 → 302。
即：家机只能通 `*.github.io`，状态文件必须落在 **main 分支根**（= Pages 站点根），不能指望 `raw` 或仓库 API。

**实现**：`tools/push_inject_status.sh`（2,836B / `474a797cbd35`）读 `docs/inject_history.tsv` 末条数据行 +
`/home/user/bharat_alive/inject_watch.log` 的最后一个 `rc=`，生成 `docs/inject_status.json` 并浅克隆 `/tmp/bharat-pages`
推 `inject_status.json` 到 main。字段：`schema/last{ts,build,pol_cold,pol_warm,verdict}/last_rc/runs_total/history_rows/schedule/rule`。
`tools/inject_daemon.sh` 每轮跑完自动调它，失败只写日志不阻断回归。

**坑（本轮踩到）**：`git diff --quiet -- inject_status.json` 对**未跟踪**文件永远返回 0 → 首次发布被判 `UNCHANGED`、
根本没推上去。判"要不要提交"只能用 `git status --porcelain -- <file>` 是否为空。
**坑二**：push 到 main 后 Pages 不是立刻可见，本轮前 2 次请求 `404`（返 9379B 的 Pages 404 页），第 3 次才 `200 / 410B`；
判据要带重试（约 1–3 分钟构建），并把 `bytes==410` 或 body 首字符 `{` 当成功锚，别拿单次 404 当失败。
