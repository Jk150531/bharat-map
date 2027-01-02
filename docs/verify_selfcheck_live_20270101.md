# 线上自检页与仓库正本的对账脚本化（2027-01-01）

## 背景
12-31 那波「线上 selfcheck.html 可达性与字节一致」是手敲 curl + cmp 一次性核的，结论只落进了 md，没有可复跑的判据。之后页又升了两版（24957B→24963B→25556B），旧 md5 记录一度是错的（`c756231e0b36` → 真值 `9ff2e7b09882`）。设备端一旦打开的是 CDN/浏览器缓存的旧页，回传的 `total` 就会比源码少，人眼看 PASS 看不出差别。

## tools/verify_selfcheck_live.py（3618B / `82857d2f0330`）
三关，任一不过 rc=3：
1. `curl -sL "<base>/selfcheck.html?cb=<时间戳>"` 的字节与 md5 与仓库 `docs/selfcheck.html` 全等（Pages 约 1 分钟延迟，默认 8 次 × 15 秒轮询，`--no-poll` 关掉）；
2. 页内 `CPS` 数组长度 == `docs/glyph_coverage.tsv` 数据行数（首行表头不计，当前 3569）；
3. 页内 `REFS` 为 6 个参照且存在 `notdefRefs` 输出（旧版页两项都缺）。
最后一行固定 `VERDICT OK|FAIL`，失败时逐条打 `WHY …`。

## 本轮实测
- 正例：线上 25556B / md5 `dad67386dc94…` 与仓库全等，`LIVE CPS=3569 want=3569`，`REFS=6 notdefRefs=yes` → `VERDICT OK` rc=0。
- 负例A：本地 `http.server 18771` 供一份把 `notdefRefs` 改坏的页 → 两条 WHY（md5 不一致 + 无 notdefRefs），`VERDICT FAIL` **rc=3**。
- 负例B（单元级）：把页内 CPS 末位去掉一个 → `3569→3568` vs 覆盖表 3569，走「页落后于源码」分支。
日志见 `docs/verify_selfcheck_live_20270101.log`。

## 用法
`python3 tools/verify_selfcheck_live.py [--base URL] [--tries N] [--wait S] [--no-poll]`；发布 `selfcheck.html` 后、以及设备回传 `total` 与本地不符时先跑这个，再看 `tools/selfcheck_judge.py`。
