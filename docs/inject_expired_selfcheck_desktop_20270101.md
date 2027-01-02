# selfcheck 页桌面口径 1920×1080 dsf1 到期三档（补齐到期矩阵第 6 格）

矩阵此前 5 格（index 平板/桌面、fast 平板/桌面、selfcheck 平板），**selfcheck 只有平板档**。本轮补桌面档。

## 真数（2027-01-01 22:1x，线上 v393）

```
VP 1920x1080 dsf=1.0 HOST=jk150531.github.io
[normal]   http=200 t=2.34s blocked=0 aka_req=0 host_req=1 judge_rc=0
  RES RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6 vp=1920x1080 dsf=1
  JDG JUDGE ACCEPT
[aka404]   http=200 t=2.81s blocked=1 aka_req=1 host_req=1 judge_rc=0
  RES RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6 vp=1920x1080 dsf=1
  JDG JUDGE ACCEPT
[origin404] http=404 t=12.55s blocked=3 host_req=3  →  RES(none)，正控按预期拿不到行
PROBE aka-in-aka404 fired=1 blocked=1 status=404
SUMMARY checks: base_accept=true aka_accept=true aka_res_same=true aka_intercept_alive=true
        page_selfcontained_no_aka=true control_blocking_effective=true no_pageerror=true → pass=true
```

- 平板档 vs 桌面档：`3.00s→1.96s`（1280×800 dsf2）对比 `2.34s→2.81s`（1920×1080 dsf1）；两档 RESULT 行**除 vp/dsf 外逐字相同**（tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6），CPS 与缺字判据不随视口变。
- 到期矩阵至此 **6 格全 PASS**。

## 本轮撞到并修掉的一处（会让整档假红）

**Pages 边缘对 `selfcheck.html` 偶发返 503**：首跑 aka404 档 `http=503`、`blocked=0`、`t=64.1s`，整档只拿到空页 → `RESULT FAIL`（`aka_accept=false / no_pageerror=false`）。这不是站点退化，是边缘 503。
`tools/inject_expired_selfcheck.py` 已加：换 `cb`（毫秒+尝试序号）最多重试 3 次，只有 `http==200` 才继续等 RESULT，结果里多记 `tries`。加后同一命令一次通过（normal 2.34s / aka404 2.81s）。
同一坑在 `tools/inject_expired.py` 上一轮也修过（那里是加 cb + 记 http）。**结论：线上探针一律「带 cb + 记 http + 非 200 就重试」，别把一次 503 当成页面退化。**

## 复现

```bash
env -u FONTCONFIG_FILE /opt/python3.12/bin/python3 tools/inject_expired_selfcheck.py --vp 1920x1080 --dsf 1
```

日志 `docs/inject_expired_selfcheck_desktop_20270101.log`。
