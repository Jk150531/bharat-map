# 绕开 adb：平板自己开一个网址就能跑完缺字验收（2027-01-01 12:25）

## 为什么改路子
台账最靠前未闭的卡点从 23:43 挂到现在：**真机 nabu/21051182C 缺字验收 BLOCKED**。中间十来轮全在加 adb 侧的发现手段（三路发现、ARP 邻居、单播互通、Tailscale 对端、四档状态机），但**堵点本身没动**——平板不在同一张网，再多的探测也只是把「不在」证得更狠。

缺字这件事的判据本来就不需要 adb：它只需要**那台设备自己的字体**把站点的 3568 个码位画一遍，看有没有画成空框。把这段检测做成一个网页，平板自己打开就跑完了。

## 交付
- `docs/selfcheck.html`（24 957 B / `c756231e0b36`）：单文件零外链，内嵌 `docs/glyph_coverage.tsv` 里 count>0 的全部 3 568 个码位。打开即用 canvas 逐字符画一遍，判据与 `tools/fontfallback_probe.py` **同一段空框哈希**（`\uE123`/`\uE124` 两个私用区码位做 notdef 参照），出红色豆腐格 + 一行可复制的 `RESULT`。
- `tools/make_selfcheck.py`（4 925 B）：从 tsv 生成上面那个页面，码位集变了重跑一次即可。
- `tools/selfcheck_run.py`（2 144 B）：Playwright 按视口/DPR 打开页面、等它自己算完、原文回显 `RESULT`。顺带修掉容器重启后 playwright 版本号对不上导致 `chrome-headless-shell` 找不到的问题——自己 glob `chromium-*/chrome-linux/chrome` 传 `executable_path`。
- 短链（小时级有效，验完即可弃）：`https://aka.doubaocdn.com/s/vOyKbMFKKP`（GET 200 / `text/html` / 24 957 B / md5 `9ff2e7b09882`，与本地一致）。

## 三跑（`docs/selfcheck_20270101.log` 19 行 / `067285785873`）
| 跑 | 结果 | rc |
|---|---|---|
| 正例 393x851 dsf3 | `RESULT PASS tofu=0 blank=0 total=3568 notdefJudge=1` | 0 |
| 正例 800x1280 dsf2 | 同上（vp/dsf 随之变化）| 0 |
| 负例：CPS 里塞一个私用区 `U+E023` | `RESULT FAIL tofu=1 total=3569`，并逐个列出 `tofu: U+E023` | 1 |

负例是关键：证明这页在**任意设备的原生字体**下真的会抓到空框，不是一律 PASS 的装饰。

## 设备侧动作（两分钟）
平板浏览器打开短链 → 等一秒 → 截屏或点「复制结果」把 `RESULT` 那行传回来。
`RESULT PASS` 即缺字验收通过；`FAIL` 会直接列出缺的码位，拿回来就是修复清单。

## 补：从「小时级短链」换成 Pages 常驻路径（12:30 实测）
问题：上一版只出了 aka 短链 `https://aka.doubaocdn.com/s/vOyKbMFKKP`，小时级就 404。平板拿到卡片不一定会马上打开，过期就得重做一遍。
改法（一处改动）：`publish/selfcheck.html`（= `docs/selfcheck.html` 同一份，24957B / md5 `9ff2e7b098820403de86fde65fdc873c`）由 `deploy_pages.sh` 跟 `fast.html` 一起铺到 Pages 根，常驻地址：

```
https://jk150531.github.io/bharat-map/selfcheck.html
```

Pages 实测（`?cb=` 打散缓存，20 次轮询）：前 4 次 404（推送后传播中），第 5 次 200 / `text/html` / 24957B / md5 与本地逐字节一致。

线上页自证 `tools/selfcheck_live.py`（与 `selfcheck_run.py` 的区别：那份跑 `file://`，这份真从 https 取回来在浏览器里跑）三档全 PASS：

| 视口 | dsf | HTTP | RESULT |
| --- | --- | --- | --- |
| 393x851 | 3 | 200 | `RESULT PASS tofu=0 blank=0 total=3568 notdefJudge=1 vp=393x851 dsf=3` |
| 800x1280 | 2 | 200 | `RESULT PASS tofu=0 blank=0 total=3568 notdefJudge=1 vp=800x1280 dsf=2` |
| 1280x800 | 1 | 200 | `RESULT PASS tofu=0 blank=0 total=3568 notdefJudge=1 vp=1280x800 dsf=1` |

日志 `docs/selfcheck_live_20270101.log`（19 行 / `a6e404aded08`）。

注意：这三跑证明的是「线上那一份能被浏览器打开、自己算完、判据不误报」，字体仍是容器里的 Linux 字体集；平板 Android 自带字体下的结论，只能由那台机自己打开这一页得出（点「复制结果」把 RESULT 行传回）。所以短链过期不再影响验收——常驻地址没有有效期。
