# v392 修复：短链 404 时底图不再消失、pageerror 归零

上一轮（`docs/v391_短链全过期首屏后果自证.md`）把 aka 5 条短链全打 404 后拿到三条事实：
不白屏、首屏慢 2.06 倍、**底图静默消失** + 1 个 `pageerror: "0"`。本轮只修这两处。

## 改了什么（`js/app.js`，728416B / `e93e5af349df`）

1. **底图回落**（原来直接 `ri.setAttribute("href", cdnU(...))`，无第二跳）
   新增 `setRelief(ri, rel, revealMs)`（第 1235 行）：
   - 先用 `new Image()` 探 aka 短链；`onload` 才挂 aka（省得白等）；
   - `onerror` 或 **1.5 s 超时**挂同源 `assets/relief*.webp|jpg?b=BUILD`；
   - `cdnU` 返回原路径（本地/预览没注入 CDN）时直接挂，不探。
   - 两处调用替换：`:1453` 轻量档（两个 rAF 后）、`:1455` 普通档。
   > 为什么不能用 `<image onerror>`：SVG `<image>` 在 Chrome 里**不发 error 事件**，
   > 走事件监听等于没改。必须用 HTML `Image` 先探。
2. **`throw 0` → `throw new Error("cdn" + r.status)`**（`:1229`，`jget` 的 `!r.ok` 分支）。
   裸 `0` 被上游未接住的 Promise 分支漏成 pageerror；带信息的 Error 既保留回落语义，也不再污染计数。

## 实测（本地重建件，`http://127.0.0.1:8987`，393×851 dsf1 帧1500）

| 档 | t_ready | 底图 href | pageerror | 判定 |
| --- | --- | --- | --- | --- |
| normal | 0.98s | `Qk3KkPgGkp`（aka） | 0 | PASS |
| aka 全 404 | 6.63s | **`relief-m.webp?b=…`（同源）** | **0** | **PASS** |

`RESULT PASS`（修前线上同一注入是 `RESULT FAIL`）。判据三项同时达标：
内容不丢（政权16/城址22/地理6/河名7/右栏有）、底图回落（`relief_via_aka=1`）、`pageerror=0`。

## 边界（必须写清）

- 测的是**本地重建件**，基线是 127.0.0.1，abs 时间（0.98/6.63）**不能与上一轮线上 4.68/9.63 直接相减**；
  可比的是三个布尔/计数判据：`relief_via_aka`、`pageerror`、内容计数。
- **尚未上线**：`publish/` 已重建但 Pages 上仍是 v391 旧产物，改动要等下一次刷链（`refresh_run.sh build` → 上传 → `finish`）才生效。
- 404 档 6.63s 仍明显慢于 normal：5 条短链仍要先打死再回落，这次只修了「丢内容」，没修「多等」。
  要压这段得让 `cdn.json` 注入时同时带同源 fallback 预连接或改用 `<link rel=preconnect>`，未做。

## 复现

```bash
cd /home/user/Doubao/chats/38459493251114242/bharat-site
python3 build_publish.py                      # 产出 publish/（BUILDNO 不变，仍是 v391）
(cd publish && python3 -m http.server 8987 --bind 127.0.0.1 &)
python3 tools/inject_expired.py http://127.0.0.1:8987
# 期望：normal PASS / 404 PASS，第二行 imgs 里是 relief-m.webp?b=… ，pageerror=0
```
