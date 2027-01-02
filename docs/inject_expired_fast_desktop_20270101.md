# fast 页桌面口径 1920×1080 dsf1 到期实测（补齐到期矩阵第 5 格）+ 注入器三处判据修正

在此之前到期矩阵只有 4 格（index 平板/桌面、fast 平板、selfcheck 平板），**fast 页在桌面口径从没跑过**。
本轮补这一格，顺带撞出注入器自身三个会让测试"假绿"的缺口。

## 一、真数（2027-01-01 21:5x，线上 v393，桌面 UA）

```
# inject_expired base=https://jk150531.github.io/bharat-map/ page=fast.html 1920x1080 dsf1 ua=desktop 帧1500
RUN normal   http=200 t_ready=4.00s pol=16 sites=26 geo=27 riv=18 panel=1 build=v393 relief_via_aka=0 aka_blocked=0  pageerror=0 | PASS
RUN 404      http=200 t_ready=10.63s pol=16 sites=26 geo=27 riv=18 panel=1 build=v393 relief_via_aka=1 aka_blocked=39 same_blocked=0 pageerror=0 | PASS
RESULT PASS
```

- 首屏 4.00s → 全到期 10.63s（**2.66×**），标签计数 16/26/27/18 与 index 桌面档逐项相同；底图从 `VO26Y9oTpO` 切到同源 `relief.jpg?b=v393`，**aka 全 404 后仍出图**。
- 与 fast 平板档比对：平板 2.87s→5.55s、aka_blocked 22；桌面 4.00s→10.63s、aka_blocked 39。**慢与请求数都随视口变大而升**（39 vs 22 是逐帧快照链在更大画布上引发更多重绘请求，不是漏拦）。
- 到期矩阵至此 **5 格全 PASS**（index 平板/桌面、fast 平板/桌面、selfcheck 平板），2027-01-08 短链到期不影响可用性。

## 二、跑这一格时撞出的三个缺口（都已修，verifiable）

1. **`t_ready=None` 被静默判 PASS**：就绪等待窗固定 10s（40×250ms），桌面 404 档超过 10s 时 `ready=None`，而 `pass` 只看 geo/riv/sites，于是"没在窗内就绪"被当成"就绪"。改：`ok` 要求 `t_ready is not None`，打印改 `T-OVER`，新增 `--ready-s`（默认 10s）。
   **负例（必须红）**：`--ready-s 0.25` → `t_ready=T-OVERs ... | FAIL` 两档全 FAIL、`RESULT FAIL`。
2. **主文档 503/空白被当成"渲染失败"**：裸 URL `?year=…&lang=zh` 会被 Pages 边缘缓存，复跑时拿到空文档（`svg=0x0 build='' aka_blocked=0`），看着像站点崩了。改：URL 追加 `&cb=<epoch-ms>` 穿透缓存，并记录主文档 `http=` 状态，`ok` 要求 `http==200`。加 cb 后同一口径立刻正常（上面真数即修后值）。
3. **口径标签错**：脚本原来恒定 `is_mobile=True` + Pixel 7 UA，所以历史上的"1920×1080 桌面档"其实是**宽屏 + 手机 UA**。新增 `--ua mobile|desktop`，桌面档才用 Windows Chrome UA 且 `is_mobile=False`。

## 三、复现命令

```bash
# 桌面口径（本轮新增格）
env -u FONTCONFIG_FILE /opt/python3.12/bin/python3 tools/inject_expired.py \
  "https://jk150531.github.io/bharat-map/" --page fast.html --w 1920 --h 1080 --dsf 1 --ua desktop --ready-s 30
# 判据负例（应 RESULT FAIL）
... --page fast.html --w 1920 --h 1080 --dsf 1 --ua desktop --ready-s 0.25
```

日志：`docs/inject_expired_fast_desktop_20270101.log`（手机 UA 宽屏档）、`docs/inject_expired_fast_desktop_ua_20270101.log`（真桌面 UA，真数）、`docs/inject_expired_readyover_negcase_20270101.log`（T-OVER 负例）。

坑：**别用裸 URL 判线上是否"还能出图"**——Pages 边缘偶发对同一 URL 返 503 或空文档，被缓存后每次都复现同一假象；先 `&cb=` 再下结论。
