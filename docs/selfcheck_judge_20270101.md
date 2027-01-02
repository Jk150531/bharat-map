# 设备回传 RESULT 的机器判定：PASS 不等于验收（2027-01-01）

## 为什么要这一步
真机只回一行文字时，人工看「PASS」就签收有两个洞：
1. `PASS` 只表示 `tofu=0 且 blank=0`；若 `notdefJudge=0`（豆腐块判据没成立），一个缺字设备同样会「PASS」。
2. 页面是静态的，设备打开的可能是旧版（`total=3568`、无 `notdefRefs`），PASS 只覆盖旧码位集。

## 新增 tools/selfcheck_judge.py
读 RESULT 行（`--text` / `--file` / stdin），三关全绿才 ACCEPT：
- 行首 `RESULT PASS`；
- `total` == 页内 `CPS` 长度（默认从 `docs/selfcheck.html` 现算，不写死）；
- `notdefJudge=1` 且 `notdefRefs` 存在、分子 ≥ 2。
退出码 0 ACCEPT / 3 REJECT / 2 无 RESULT 行。

接线：`tools/selfcheck_run.py`（file://）与 `tools/selfcheck_live.py`（线上 URL）跑完页面后都调判定器，打印 `JUDGE …` 并把失败并入退出码——以前只查 `"RESULT PASS" not in res`。

## 本轮实测
- 判定器六例（真 PASS / 判据没起来 / 页版本落后 / 旧版无 refs / 真 FAIL / 无行）：结果与预期逐条相符，见 `selfcheck_judge_20270101.log`。
- `selfcheck_live.py --vp 1280x800 --dsf 2` 打线上页：`RESULT PASS … total=3569 notdefJudge=1 notdefRefs=3/6` → `JUDGE ACCEPT expect_total=3569` rc=0。
- `selfcheck_run.py --vp 1280x800 --dsf 1` 打本地页：同样 ACCEPT rc=0。
- 三个脚本 `py_compile` 通过。

## 判读约定
`notdefRefs=3/6` 是「同形参照个数」，不是缺字数；`ACCEPT` 只证明「这一台设备把 3569 个码位都画出了非空、非豆腐块字形，且豆腐块判据本身有 ≥2 个参照成立」。视觉/布局仍由 `sweep_device` 那条线负责。
