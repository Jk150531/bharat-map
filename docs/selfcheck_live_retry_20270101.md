# selfcheck_live 加 Pages 503 重试（2027-01-01 22:4x）

上一条回执写的通用判据「线上探针一律带 cb + 记 http + 非 200 重试」在本轮落到最后一个缺口上：
`tools/selfcheck_live.py`（直接打线上 `selfcheck.html`，取回那一份自己算的 RESULT）此前是**单次 goto、无 cb、无重试**，
Pages 边缘一抖 503/404 就直接抛 traceback，分不出「自检页退化」和「边缘抖」。

## 改法（口径与两个注入器一致）
- goto 包成「换 cb（毫秒 + 尝试序号）最多 3 次」，结果打 `HTTP <code> tries=<n>`；
- 只有 `http==200` 才继续等 `#res` 出 RESULT 行；
- 三次仍非 200 → `RESULT FAIL http=<code> tries=3（边缘非 200，重试 3 次仍拿不到；不是自检页结论）`，rc=1；
- `wait_for_function` 包 try：http=200 但窗内没算出结论 → `RESULT FAIL no-RESULT 行`，rc=1（不再 traceback）。

## 实测
- 正例 1280x800 dsf2：`HTTP 200 tries=1` → `RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6` → `JUDGE ACCEPT`，rc=0
- 负例 `--url .../nope.html`：`HTTP 404 tries=3` → `RESULT FAIL http=404`，rc=1
日志：`docs/selfcheck_live_retry_20270101.log`（正反两档同文件）。

## 全站线上探针口径现状（本轮盘点）
- 已带重试：`inject_expired.py`（3 次 + tries）、`inject_expired_selfcheck.py`（3 次 + tries）、`link_check.py`（--retry 2 退避 + 文本首字节判）、`expired_matrix_run.py`（判 http==200）
- 本轮补齐：`selfcheck_live.py`
- 不需页面级重试：`verify_live.py`（逐文件 curl 比 md5，自带重试）、`sweep_device.py`/`cdn_expiry.py`（不是取页面判内容）
