# 自检页在 aka 全到期下仍出 RESULT 行（v393 线上实测）

- 时间：2027-01-01 21:0x（CST）｜口径：线上 `https://jk150531.github.io/bharat-map/selfcheck.html`，1280×800 dsf2
- 工具：`tools/inject_expired_selfcheck.py`（三档：normal / aka404 / origin404）｜日志：`docs/inject_expired_selfcheck_v393_20270101.log`

## 为什么要测
真机（小米平板5 nabu / 21051182C）缺字验收靠线上自检页自己算出的 `RESULT` 行，家机看门链用
`adb uiautomator dump` 读回这行再判。首包 aka 短链 **2027-01-08 到期**，若这页依赖 aka，
到期后读回永远拿不到行 → 整条验收链在设备到场那天也断。此前只验过 index / fast 两个入口。

## 实测
| 档 | http | t | 页面自身 aka 请求 | 拦到 | RESULT 行 | judge |
| --- | --- | --- | --- | --- | --- | --- |
| normal | 200 | 3.00s | 0 | 0 | `RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6 vp=1280x800 dsf=2` | ACCEPT rc=0 |
| aka404 | 200 | 1.96s | 0 | 1（正控 probe） | 与 normal **逐字相等** | ACCEPT rc=0 |
| origin404（正控） | 404 | 8.03s 超时 | 0 | 1 | 无 | 跳过 rc=2 |

## 两条关键口径
1. **自检页是自包含的**：全文件 25,556B 里只有 1 个内联 `<script>`、2 个 `<meta>`，`href=`/`src=` 外链数 **0**，
   无 CSP。所以 aka 到期对它影响是 **0 条请求**，不是「拦不拦得住」的问题。
2. **「页面 0 条 aka 请求」不能当「aka 已拦住」的证据**（空判）。所以 aka404 档主动在页内 `fetch` 一次
   `aka.doubaocdn.com/s/probe_…png` 当正控：被 route 打成 **status=404**、blocked=1 → 拦截确实活着；
   origin404 档把同源也打 404 → 页面拿不到 RESULT（control=OK，证明 route 真生效）。
   坑：headless 里 `new Image()` 不设 width/height 不发请求（实测 fired=0），正控必须用 `fetch`。

## 结论
aka 短链到期**不影响真机验收链**：自检页到期前后出同一行、同一 PASS、judge 同 ACCEPT。
到期矩阵至此 4 格：index 平板/桌面、fast 平板、selfcheck 平板 —— 全部 PASS。
