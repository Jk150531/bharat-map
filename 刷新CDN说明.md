# 首包 CDN 刷新（每周一次）

aka.doubaocdn 的短链是**带签名的临时链接**（`x-expires` 约 7 天）。过期后线上不会白屏——加载器 4.5/6 s 后自动退回 github.io——但首屏会退回慢速。所以每周一重传重发一次。

现在 CDN 上有 **33 个对象**（体积按"首屏必须"和"翻帧才用"分开，弱网首屏从 11.7 s 降到 5.7 s）：

| 对象 | 来源文件 | 备注 |
| --- | --- | --- |
| 主脚本 | `gzip -9 -c publish/js/app.js > /tmp/app.js.gz` | `cdn.json` 的 `js/app.js`，带 `?gz=1` |
| 首屏数据 | `gzip -9 -c publish/data/boot.json > /tmp/boot.json.gz` | `cdn.json` 的 `data/boot.json`，带 `?gz=1` |
| 两张底图 | `publish/assets/relief-m.jpg`、`relief.jpg` | 直接传，不压 |
| 核心数据包 | `/tmp/data-core2.tar.gz` | 25 个 json（regions/rivers/land-far/paleo/physgeo/site-coords/polity-colors/figures + evx-* 17），371 KB，`fast-bundle.json` |
| 28 个断代快照 | `publish/data/snap/*.json` 逐个传（单个最大 181 KB） | 一条一个短链，写进 `fast-frames.json`，翻到哪帧取哪个 |
| 人物库 | `/tmp/bio.tar`（256 个 `bio-*.json`，109 MB，**不压缩**） | 一个短链 + 一份偏移表，浏览器按 `Range: bytes=起-止` 只取那一个文件，实测 100–330 ms |
| 人物库 | `/tmp/bio.tar`（256 个 `bio-*.json`，109 MB，**不压缩**） | 一个短链 + 一份偏移表，浏览器按 `Range: bytes=起-止` 只取那一个文件，实测 100–330 ms |
| 人物库 | `/tmp/bio.tar`（256 个 `bio-*.json`，109 MB，**不压缩**） | 一个短链 + 一份偏移表，浏览器按 `Range: bytes=起-止` 只取那一个文件，实测 100–330 ms |
| CDN 入口页 | `publish/fast.html` | 构建时自动生成，见第三节 |

## 一、步骤

1. 进项目、切到 vm 环境：
   `cd /home/user/Doubao/chats/38459493251114242/bharat-site`

2. 版本号 +1（三处一起：`build_publish.py` 的 `BUILDNO`、`sw.js` 的 `CACHE`/`MIRC`、`version.json` 的 `build`），然后
   `python3 build_publish.py && cp sw.js version.json manifest.webmanifest publish/`

3. 压包 + 上传，拿新短链：
   `gzip -9 -c publish/js/app.js > /tmp/app.js.gz`、`gzip -9 -c publish/data/boot.json > /tmp/boot.json.gz`，
   用 FileBatchUpload 传 `app.js.gz`、`boot.json.gz`、两张底图、`/tmp/data-core2.tar.gz`、`publish/data/snap/*.json`（28 个，一次传）。

4. 写回配置：`cdn.json` 四条（两条 gz 带 `?gz=1`）、`fast-bundle.json` 的 `url`、`fast-frames.json` 的 28 条键值（键是 `data/snap/f_xxx.json`）。

5. **再构建一次**（这一步会顺手重生成 `publish/fast.html`，把新短链嵌进去）：
   `python3 build_publish.py && cp sw.js version.json manifest.webmanifest publish/`

6. 传 `publish/fast.html` 到 CDN，得到新的入口短链——这条就是给手机用的秒开地址。

7. 发布：`bash deploy_pages.sh "vNNN 刷新 CDN 首包"`

## 二、核心数据包（改了 data 目录才需重打）

```bash
cd publish && python3 - <<'PY'
import tarfile, os
core = ["regions.json","rivers.json","land-far.json","paleo.json","physgeo.json",
        "site-coords.json","polity-colors.json","figures.json"]
files = ["data/"+f for f in core]
files += ["data/"+f for f in sorted(os.listdir("data")) if f.startswith("evx-")]
with tarfile.open("/tmp/data-core2.tar.gz","w:gz",compresslevel=9) as t:
    for p in files: t.add(p, arcname=p)
print(len(files), os.path.getsize("/tmp/data-core2.tar.gz")//1024, "KB")   # 25 个，371 KB
PY
```

## 三、人物库（bio.tar + 偏移表）

人物不要切成 256 个短链，也不要压——压了就没法按字节范围取。做法是打一个**不压缩的 tar**，
浏览器发 `Range: bytes=起点-终点`，只下那一个约 435 KB 的文件（CDN 返回 206，跨域可用）。

```bash
cd publish && python3 _tools/pack_bio.py
```

脚本做两件事：把 `data/bio-*.json` 按序号打进 `/tmp/bio.tar`，同时把每个文件的
`[内容起点, 长度]` 写进项目根 `bios-index.json`。上传 `/tmp/bio.tar` 后把短链写进
`fast-bios.json` 的 `url`；`bios-index.json` 由 `make_fast.py` 直接嵌进 `fast.html`（约 9 KB）。
人物数据没变也要重传——短链 7 天过期。

## 四、fast.html 是什么

`build_publish.py` 每次构建结束都会跑 `make_fast.py`，把 `publish/index.html` 变成能脱离 github.io 独立起站的版本：底图预取、app.js、boot.json 全换 CDN 绝对短链；摘掉 `manifest`/`apple-touch-icon`/同源快照预取；注入一段 fetch 补丁，`data/*.json` 先在 `data-core.tar.gz` 里找，找不到才回 github.io。

顺序不能反：**先改 `cdn.json`、`fast-bundle.json`，再构建，再传 `fast.html`**。

## 五、验收

```bash
curl -s "https://jk150531.github.io/bharat-map/index.html?x=$RANDOM" | grep -o '__BUILD = "v3[0-9][0-9]"'
```

再用 393 宽安卓 UA 打开 CDN 入口短链，确认：`window.__BUILD` 是新版本、河名 10.8 px、`#ms-evt-n` 显示 `(91)`（说明数据包命中）、控制台无报错、到地图可见 ≤ 3 s。

## 六、兜底

- `cdn.json` 写坏 → 加载器 6 s 后回落 github.io；
- `fast-bundle.json` 写坏 → `data/*.json` 全回 github.io（慢，功能不缺）；
- 最干脆：删 `cdn.json` 重新构建发布，整站回到全走 github.io。

## 七、两个容易踩的顺序坑（v319 记）

1. **预载链接是构建时写死进 HTML 的**：`<link rel="preload" as="fetch">`
   指向 `cdn.json` 里的脚本短链和 `fast-frames.json` 里的首帧短链。
   换脚本或换首帧后必须先改这两个 json、再 build、最后传 `fast.html`，
   否则页面里预载一条、加载器要另一条，等于白预载还多下一次。
2. **gz 脚本的预载必须写 `as="fetch"`**，不能写 `as="script"`：加载器是用
   `fetch` 拉 gz 自己解压的，写成 script 通道浏览器不复用，147 KB 会下两遍。
3. 改完 `js/app.js` 一定要重传 gz 并更新 `cdn.json`；否则入口跑的是 CDN 上的旧脚本。
   v318 期间就因为改脚本没同步回退，出现了「脚本换了、界面没换」的假象。
4. **本地验证前必须把 `cdn.json` 清空**（`cp cdn.json /tmp/cdn.bak; echo '{}' > cdn.json`，
   测完再还原并重建）。否则本地页面首选的仍是 CDN 上的旧脚本，你会看到「改了没生效」，
   v320 就因为这一点白测了两轮。
5. **样式只认 `css/style.css`**：构建时用 `/tmp/node_modules/.bin/csso` 现压成 `style.min.css` 再内联。
   v320–v322 的坑：构建脚本写的是「有 style.min.css 就用它」，而那个文件一直停在旧版，
   于是改在 style.css 里的安卓轻量档样式连续三版都没上线，线上只有 JS 的减负生效。
   现在 min 每次构建重写；`/tmp/node_modules` 会随环境重置消失，缺 csso 时构建自动退回未压缩源文件
   （只是大 23 KB，样式内容一定是最新的）。装法：`cd /tmp && npm i csso-cli terser --no-audit --no-fund`。
6. **v323/v324 的自动降档（两级）**：安卓上页面自己量帧，首次交互后 8 s 内出现 5 次 >120 ms 长帧，
   `localStorage.bh_lite` 加一档，下次打开以该档启动：
   - `1` 轻量：不建纸纹/排线层、关背景模糊、轻阴影；
   - `2` 素图：再撤地形底图与纸色罩（连 87 KB 底图都不下载），只留分区填色+海岸线+河网。
   一轮只升一档，最多到 2。要临时看全效果加 `?full=1`；要让某台机器重新测，清掉 bh_lite 即可。

7. **v326 的栅格降采样（RASTER）**：已判定过卡的机器（bh_lite≥1）启动时把 `#atlas` 的布局盒缩到 1/1.45，
   再用同倍数的 scale 放大回去——屏幕尺寸、坐标、命中全不变，浏览器真正栅格化的像素少 52%。
   实现要点：`RASTER` 必须在 `boot()` 最开头、任何取景之前定好；`viewGeom()` 里 `clientWidth*RASTER`
   乘回来，与 `applyTransform` 的 `k*RASTER` 互相抵消；比例尺与导出两处也各乘一次。
   改动这里必须回归：取景是否一致（截图 dy=0 对齐）、比例尺数字、拖动是否 1:1、导出图坐标。

8. **v327/v328 的「常驻合成层」与安卓默认轻量档**：
   - v327 起，安卓（以及任何 `bh_lite≥1` 的机器）在 `<html>` 上加 `is-steady`。
     旧行为是每次手势开始/结束都切 `#atlas.is-camera-moving`：一次隐藏 5 类图层、再把整幅矢量的
     `shape-rendering` 换一遍，慢机上等于把 33k 个点连着重画两遍（单帧到秒级），手指一按就冻住。
     `is-steady` 下不再挂这个类，改看 JS 里的 `CAM_BUSY` 决定用 3D 还是 2D transform：
     拖动只做 `translate3d` 平移（搬纹理），图层内容一次都不动。
     `?steady=0` 可回旧行为做 A/B。
   - v328 起，安卓首次打开即 `LITE=1`（原先要等看门狗测到掉帧才升档，可第一屏最贵的那次栅格化
     早就把机器卡死了，压根等不到看门狗）。全效果仍可用 `?full=1`；`?lite=0/1/2` 仍旧手动指定。
   - 改这两处要回归：`html.is-steady` 是否存在、拖动中 `#gl-regions`/河名/地貌名是否仍可见、
     松手后文字是否恢复锐利（缩放动画结束会走一次 2D transform 重栅格化）。

9. **v329 的安卓减面**（只作用于 `bh_lite≥1`，即安卓默认档）：
   - `#gl-regions`（51 个区块的区界细线）在 `buildRegions()` 里先用 `simplifyRing()` 做 RDP 抽稀，
     容差 `0.05°`：2.31 万点 → 1.27 万点（保留 55%），`d` 长度 289 KB → 158 KB。
     0.05° 在总览比例下不到半个像素，缩到 6 倍才 1 像素，肉眼无差。抽稀后的 `d` 缓存在 `_REG_D`（boot 会调两次）。
   - `#land` 实测 `fill:none; stroke:none`（本来就看不见），轻量档不再给它塞 `d`。
   - 海岸三圈浪花 `#coast-foam-a/-b/coast-foam`（12/7/3.2 px 宽描边、透明度 10~18%，整条 2870 点海岸线各描一遍）
     轻量档整层不下：`removeAttribute("d")` + `display:none`。
   - 回归：`?lite=1` 下 `#gl-regions path` 的 `[ML]` 计数应为 12668、`#coast-foam-a` 无 `d`；`?full=1` 应回到 23117 且三圈浪花在。

10. **v330：地形图延后一拍 + 文字白边收细**（都只作用于 `bh_lite≥1`）：
   - `#relief-img` 的 `href` 不再在 boot 里同步挂上，改成 `requestAnimationFrame` 两次之后再挂（`opacity` 60 ms 后到 1）。
     264 KB 的 JPEG 铺满全图、在 2.4 倍像素下重采样是最贵的栅格动作之一；推迟后首帧先出纸底+政权填色+海岸线，
     地形随后淡入。素图档（档 2）仍旧整层不下载。
   - 国名的白边（`paint-order: stroke`）是逐字形描一圈轮廓，天城文笔画多，是整幅图最贵的矢量之一。
     每帧渲染时原按 `字号×0.12` 设 `stroke-width`，轻量档改成 `字号×0.075`：实测 366 px 竖屏下 5.81px → 3.63px。
   - 回归：`?lite=1` 时 `#gl-labels text` 的 computed `stroke-width` 应约为 `?full=1` 的 62%；
     首屏出现时若地形尚未铺上、200 ms 内补上，即为预期。

## 11 · v331：上色表进关键路径，补区界不再重画整图
- `figures.json`（12 KB）、`polity-colors.json`（1.8 KB）、`site-coords.json`（8 KB）从 `hydrateExtras()`（500 ms 后）搬回 boot 的 `Promise.all` 关键路径。原先首帧渲染时 `POLCOL` 是空的，等 500 ms 后这几份小表回来再 `gotoFrame()` 整帧重算一次——等于首屏刚画完又重画一遍，安卓上就是「打开后一顿」。
- `hydrateExtras()` 现在只补 `regions.json`（528 KB 的唯一大件），且**只在真拿到数据时**才动作；动作也从整帧 `gotoFrame()` 降为 `buildRegions()` + `renderRegionNames()`——政权填色和大区细线互不相干，没必要重算栅格。
- 回归点：安卓 UA 下首帧 `#gl-polities path` 的 `fill` 应已是正确色（不是统一灰），且 500 ms 后不再出现第二次全图重绘。

## 12 · v332：区界只下抽稀包
- `data/regions.json` 原样 538 KB（23 117 点）。可 `#gl-regions` 只是 0.45 px、opacity 0.3 的细线，画到 366 px 宽的手机上根本不需要这个精度。
- 构建时新增 `publish/data/regions-lite.json`：对 regions 做 RDP（容差 0.012°≈1.3 km，图上不到 0.2 px），23 117 → 7 914 点，125 KB / gz 24.5 KB（原包 gz 70 KB）。
- `hydrateExtras()` 先取 `regions-lite`，404 才回退 `regions`。全量包还留在目录里给老缓存兜底。
- 回归点：`#gl-regions path` 的 `d` 长度约 99 792（v331 是 158 110），区界仍随缩放贴住色块、无可见缝隙或裁角。

## 13 · v333：首屏小表与首帧快照并入 boot
- 实测每个 github.io 请求有 0.3–1.2 s 的域名往返，跟体积无关：`polity-colors`（1.8 KB）、`site-coords`（8 KB）、`figures`（12 KB）各自一次请求，加起来只是并行摊平，仍然拖住首帧。
- 现在这三张表和首帧快照 `f_harappa_2600` 一起进 `payload`，跟着 `data/boot.json` 从 CDN 一次到；shim 的 `MAP` 增加了这三个键，`window.fetch` 增加 `data/snap/<id>.json` 分支先查 `D.snaps`。
- `index.html` 里那条首帧快照的 `preload`（指向 github.io）已删，避免白拉一遍。
- boot.json 403 KB / gz 131 KB（原约 330 KB）：多 13 KB gz 换掉 4 次往返，线上首屏 3.0–3.4 s（此前 3.4–4.5 s，TTFB 抖动时更差）。
- 回归点：`window.__BOOT.snaps` 只应含 `f_harappa_2600`；首屏 resource 列表里不再出现 `polity-colors / site-coords / figures / f_harappa_2600` 四条 github.io 请求。

## 14 · v334：区界层延后到空闲/首次操作再挂（并回退一次失败的栅格实验）
- 区界包（`regions-lite`）约 2 s 才回来，原先一到就 `buildRegions()`，正好砸在用户刚看到图、准备拖动的时候，强制整幅重栅格一次。轻量档改成先排进 `requestIdleCallback`（timeout 4 s），或等第一次 `pointerdown / wheel / touchstart` 再挂；桌面与 `?full=1` 仍是立即挂。
- 顺手记一笔死路：把 `RASTER` 从固定 1.45 改成「按屏幕像素预算算」会让整幅画面平移约 21 px / 39 px（`zoomAt` 锚点与 `clampTransform` 都吃这个系数）。布局盒缩小量会变，但取景补偿没跟着变，所以**不要动 RASTER 的取值方式**，只能改档位本身（`is-plain` 之类）。
- 回归点：首屏 1.2 s 内 `#gl-regions path` 应为空；首次触摸后 0.6 s 内出现，`d` 长 99 792；`#gl-polities` 的屏幕矩形应与 v333 一致（366×800 下约 left −63 / top 186 / 322×247）。

## 15 · v335：河网/古岸/周边陆地/地文注记/首段事件并入 boot
- 这五样都是第一屏要看的东西，却各自从 github.io 取（0.3–0.45 s 往返）：河网 32 KB、周边陆地 10 KB、古岸 1.1 KB、地文注记 0.9 KB、首段事件卡 13 KB gz。
- 现在进 `payload`，跟 `boot.json` 一次到；shim 的 `MAP` 补了 `rivers / paleo / land-far / physgeo`，并加了 `evx-` 前缀规则（`data/evx-<断代>.json` 先在 `D["evx-<断代>"]` 里找）。首段事件取自 `data/events-extra.json` 的 `sindhu` 键（源文件里没有拆好的 `evx-*.json`，别照文件名去找）。
- boot.json 403 → 549 KB（gz 131 → 188 KB）。首屏后只剩 `regions-lite`、下一帧快照预取、`assets/relief-m.jpg` 三条请求，线上 dcl 1.12 s、首屏 3.0 s、画面一次到位（河名不再后补）。
- 顺手记住：`lsPut` 只缓存 boot 与 rivers，boot 变大后二次访问仍然靠 localStorage，不受影响。

## 16 · v336：Service Worker 连 CDN 首包一起缓存
- 入口页走的是 `stale-while-revalidate`（有缓存就先给），同源资源也顺手进缓存；但 `aka.doubaocdn.com` 的 `js/app.js`（149 KB gz）与 `data/boot.json`（188 KB gz）属于跨域，SW 原先不碰，每次打开都要重新走一趟 CDN。
- 现在 SW 增加一条：`aka.doubaocdn.com` 的请求「缓存优先、未命中再取并回填」。每个构建的短链 id 都不同，是不可变 URL，缓存不会串版本；`activate` 时随旧版本桶一起清掉。
- 实测（本地服务，安卓 UA，6 倍降频）：首次 2.42 s；二次 1.26 s，三次 1.23 s；`app.js` 从 671 ms 降到 27 ms，`boot.json` 直接不进请求列表（已被 localStorage 攒住）。
- 回归点：`navigator.serviceWorker` 生效后，二次打开 CDN 脚本的 `duration` 应在 50 ms 内；若 CDN 短链过期（7 天），SW 缓存里的旧副本仍可用，页面不会白屏。

## 17 · v337：轻量档低缩放不出区界细线
- `#gl-regions` 是 1.2 万点的常驻路径，但它是 0.45 px、30% 不透明的细线，整幅视图下几乎看不见，却要跟着每次重绘描一遍。
- 轻量档现在 `transform.k < 1.45` 时直接 `display:none`（大区名本来也要 1.8 才出），放大到 1.45 以上再出；桌面与 `?full=1` 不变。
- 「图层」里手动关掉区界后，`regionUserOff` 会记住，缩放不再把它抢回来。
- 回归点：竖屏默认取景（k=1.2）下 `#gl-regions` 的 `style.display` 应为 `none`；双击放大后变 `""`；点复位又回 `none`。`#gl-polities` 屏幕矩形不变（left −63 / top 186 / 322×247）。
