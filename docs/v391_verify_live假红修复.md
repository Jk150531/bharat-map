# verify_live 的 sw_cache 假红：单次 5xx 就判线上坏（v391 · 2027-01-01）

## 怎么发现的
12:41:38 容器重启后跑全链体检（`docs/v391_重启后全链体检_20270101.log`），9 项里 `sw_cache` 报 `FAIL live=/ local=bharat-v391-1/bharat-v391-mir live=503`。
但同一分钟手工 `curl` 打 `sw.js?cb=`，**5/5 都是 200、3732B、md5 `d6071aefca92` 与本地一致**——线上根本没坏，是 Pages 那次抖了一个 503。

这跟 refresh 链那条老结论是同一类：**Pages 的裸 URL 首拉有缓存/上游抖动，单次结果不能当结论**（finish 阶段的裸 URL 90s 全 miss 就是先例）。差别在 verify_live 是体检工具，它一红就会被人当「线上坏了」去回滚，代价比 refresh 那边更大。

## 改法
`tools/verify_live.py`：
- 新增 `TRIES = 3` 与 `_retry(fn, url, ...)`：命中 `ERR` 或 5xx 才重试，退避 1.5s / 3s；非 5xx 立即返回、不拖慢。
- 三个网络取数点（index、fast.html、sw.js）全走 `_retry`。
- 每次取数的尝试次数记进 `ATTEMPTS[url]`，并**打进 detail**（`tries=N`）。这是关键：只报 PASS/FAIL 而不报尝试次数，重试会把「抖一下」和「真坏」都显示成一样。
- 新增 `--site`，负例才能指向本地。

## 两档负例 + 一档正例（`docs/vlive_retry_20270101.log` 18 行 / `de5a7e3b8548`）
`tools/vlive_retry_test.py` 在本机起 HTTP 服务喂 verify_live，不碰外网，可离线复现：

| 档 | 输入 | 期望 | 实测 |
| --- | --- | --- | --- |
| A | 稳定 503（永远不回 200） | 仍必须 FAIL，且 `tries=3` | `FAIL ... live=503 tries=3`，rc=3 ✓ |
| B | 首次 503、第二次恢复 | 必须 PASS，且 `tries=2` | `PASS ... ok tries=2`，rc=3（其它项因本地空体未过，与本项无关）✓ |
| 正例 | 真站全链 | 9/9 | `SUM vlive checks=9 pass=9 fail=0`，`sw_cache PASS ... tries=1`，rc=0 ✓ |

A 是防「重试把真坏吞掉」的闸：三次都 5xx 时结论仍是红。B 才是重试价值的证明：一次抖动没有变成假红。

## 边界
重试只对「5xx / 连接层错误」生效。**内容确实不同（md5 或版本号不一致）一次就判红**，不重试——那种红是真红。
