# 真机缺字验收的服务端前置：selfcheck 页线上可用性核验（2027-01-01）

真机 nabu 那条从 12-31 23:43 一直 BLOCKED（设备不在任何共享网），但它依赖的页面是服务端的事，能在无设备时先钉死。本轮只做这一件。

## 结果
| 项 | 值 |
|---|---|
| URL | `https://jk150531.github.io/bharat-map/selfcheck.html`（带 `?cb=` 取） |
| HTTP | 200 |
| 字节 | 24957 |
| md5 | `9ff2e7b098820403de86fde65fdc873c` |
| 与仓库比对 | `cmp` 全等（`BYTE-EQUAL=yes`），且与 `git show HEAD:docs/selfcheck.html` 的 md5 同为 `9ff2e7b09882` |
| 内嵌码位 | `CPS` 共 **3568** 项 |
| notdef 参照 | `0xE123`、`0xE124` 均在页内 |

## 一处旧记录纠正
此前台账/回执里记 `docs/selfcheck.html` 的 md5 为 `c756231e0b36`。本轮实测该文件（24957B）与 HEAD blob 的 md5 都是 **`9ff2e7b09882`**，线上取回也是它。`c756231e0b36` 是错的，后续一律以 `9ff2e7b09882` 为准。

## 判据
设备到手后只需：打开该 URL → 等页面自己跑完 → 点「复制结果」回传 `RESULT ...` 行。判据已在前两轮钉死：
- 正例须 `RESULT PASS tofu=0 blank=0 total=3568 notdefJudge=1`；
- 若该机 `notdefJudge=0`（自带 U+E123/E124 字形），只剩 `blank` 判据，**不算完整验收**，须补跑 `tools/selfcheck_negcase.py` 的等价注入；
- 负例已证判据抓得住：空字体集下 `RESULT FAIL tofu=3518/3568`（`docs/selfcheck_negcase_20270101.log`）。

## 顺带发现的未提交项
工作树里 `docs/glyph_coverage.tsv` 有未提交改动（91+/90-，覆盖表重生成产物），本轮未动、未提交。
