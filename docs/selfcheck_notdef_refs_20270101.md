# selfcheck 页 notdef 判据加固：单参照升级为 6 参照同形组（2027-01-01）

## 问题
旧判据只有 `REF1=0xE123` / `REF2=0xE124` 两个 PUA 参照，`judged = r1[0]===r2[0]`。
若某台设备自带这两个 PUA 字形（真机字体集里完全可能），两参照各自渲染出不同的真实字形，`notdefJudge=0`，只剩 `blank` 判据——真机验收就不完整了。

## 改法（tools/make_selfcheck.py）
- 参照扩到 6 个，混三类：PUA（0xE123、0xE124）、Unicode 非字符（0xFDD0）、未分配点（0x0378、0x0379、0x2FE0）。
- 判据改为「取渲染完全一致的最大同形组」：`tofuSig` = 成员最多的 hash 组，`judged = (tofuSig!=null && bestN>=2)`。
- `RESULT` 行新增 `notdefRefs=<bestN>/6`；`env` 行新增 `refSigs` 逐参照 `cp:hash/ink`，便于回传后反查是哪几个参照同形。

## 双档实测（本轮）
| 档 | 结果 |
|---|---|
| POS（默认字体集） | `RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6`；refSigs E123/E124/FDD0 同为 `7a53b47c/318`，0378 为 `bdd8f74/25`（非同形） |
| NEG（只挂 DejaVuSans） | `RESULT FAIL tofu=3519 blank=0 total=3569 notdefJudge=1 notdefRefs=6/6`；6 参照全同 `36903c4c/696` |

结论：判据成立（`pos_pass=True neg_fail=True`），且比旧版多一层冗余——单靠某一对 PUA 不再决定判据存亡。

## 注意
`notdefRefs` 是「同形参照个数」，不是缺字数；报告 `notdefRefs=3/6` 属正常（真机字体对未分配点可能画窄框）。判定只看 `>=2` 是否成立与 `tofu/blank` 两个计数。
