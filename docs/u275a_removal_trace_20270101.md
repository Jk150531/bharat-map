# U+275A（❚，黑色竖条）何时被移除 —— 逐提交追查

2027-01-01 收口遗留项：早前确认唯一真缺字是 `#btn-play` 里的 U+275A，但「哪一版改掉的」一直没查。本轮用逐提交计数法定位。

## 方法
不依赖 `git log -S`（该字符在历史里被多版本文件覆盖，pickaxe 需按路径逐次展开），改为：
列出 `js/app.js` 的全部 216 个触及提交（`git log --reverse --format='%h %ad %s' -- js/app.js`），
对每个提交 `git show <sha>:js/app.js` 统计 `chr(0x275A)` 出现次数，找「最后有 → 首个无」。

## 结果
- 最后一个含 U+275A 的提交：`6340f47`（12-31 23:22，v389：手机档符号缺字修复 ✕/▾ 换内联 SVG），计数 2（即 `"❚❚"`）。
- 首个不含的提交：`90cb303`（01-01 10:22，v391）——提交信息即写「播放/暂停按钮 ❚❚(U+275A) 换 ‖(U+2016)——前者 Noto CJK/Latin 均无字形，Android 必现空框」。
- 该提交 diff（js/app.js，仅 1 行）：
  `-    $("#btn-play").textContent = "❚❚";`
  `+    $("#btn-play").textContent = "‖";`
  同提交还改了 `build_publish.py`（版号）、`sw.js`（CACHE/MIRC）、`version.json`，共 4 文件 5 行。

## 现行计数（v393 工作树实测）
| 文件 | U+275A | U+2016(‖) | U+2502 |
|---|---|---|---|
| js/app.js | 0 | 1 | 0 |
| publish/js/app.js | 0 | 1 | 0 |
| publish/index.html | 0 | 0 | 0 |

`publish/js/app.js` 也已是 1 个 U+2016，说明 terser 产物在 v391 之后重建过，不是旧产物。
替换字 U+2016 属 General Punctuation，Noto Sans 常规体自带；与 `glyph_audit.py --src` 线上审计 `missing=0` 互相印证（若 U+2016 不在 Android 等效字体集内，审计必报 missing>0）。

## 结论
不是「某版悄悄丢了字符」，而是 v391（`90cb303`）明确做的换字修复；OPEN_ITEM「U+275A 何时改掉未查明」到此关闭。
