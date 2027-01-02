# 暖档预热点 miss 归因（2027-01-02 17:24 那轮 verdict=BAD）

## 事实
- daemon 17:24:37 一轮：`pol_cold=[0,0] pol_warm=[0,0] recover_s cold=[3,3] warm=[16,9] warm_preheat_miss=2 verdict=BAD`，rc=3，已推 Pages（`f46e548`），线上 `inject_status.json` 现为 `verdict=BAD`。
- 同轮 warm 日志 `/tmp/inject_regress/warm_172437.log` 两轮都是 `RESULT PASS`，`sites=12 geo=6 riv=7 lastok=0 stat={fail:5,recPending:4}` —— 页面确实走了 503 降级路径，只是**降级期策略计数为 0**。
- 16:05 那轮同口径 `pol_warm=[0,16]`、`warm_preheat_miss=1`。

## 判据口径（`tools/inject_regress.sh` 第 15-23 行）
正则 `RUN n | ... 降级: pol=(\d+).*?放通后 (\d+)s ...（PASS|FAIL)`：`pol_warm` 取的是**降级期**的拦截数，不是恢复后的。
冷档要求降级期 pol 全 0（没有预热点，首发直接失败）；暖档要求**至少一轮**降级期 pol>=1（预热点命中，降级期就已有拦截）。两轮全 0 即 `warm_preheat_miss=2` → BAD。

## 复跑定性（17:33–17:37，同参数 393x851 dsf=1 帧1500 --warm）
| 次 | 轮1 降级pol/恢复 | 轮2 降级pol/恢复 | RESULT |
|---|---|---|---|
| rep1 | 16 / 10s | 16 / 15s | PASS（miss=0）|
| rep2 | 0 / 10s | 16 / 10s | PASS（miss=1）|

复跑 4 轮里 3 轮命中、1 轮 miss；恢复始终 9–16s，都在 1–30s 判据内。

## 结论
1. **不是白屏回归**：降级、恢复、lastok 全流程成立，两轮 RESULT PASS。
2. `[0,0]` 是「暖档预热两轮同时未命中」的偶发（单轮 miss 概率约 1/4，双 miss 约 1/16，17:24 撞上了），miss 率近期在 20%–50% 之间波动，非 0。
3. 判据本身**不需要改**：`any(w pol>=1)` 正是用来抓「注入没生效」的，双 miss 时判 BAD 语义正确；但它对「预热点偶发未命中」没有分辨率，看不出是假红还是真退化——分辨方法是**同参数立刻复跑一档**，凡复跑出现 pol=16 即判偶发，不必动代码。
4. 处置：本轮不修脚本、不改判据、不删线上 BAD；下一轮 daemon（约 21:45）或复跑出现 `pol_warm` 有 >=1 即自然转 OK。若连续两轮 BAD 且复跑也全 0，才动预热逻辑。
