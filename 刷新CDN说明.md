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

## 18 · v338：照 jiangshan-map-epp 的传输层取经（首帧数据在 head 并兴起跑）
- 对照站 `https://jiangshan-map-epp.pages.dev/`（Cloudflare Pages）实测：HTML 187 KB、12 个 `defer` 脚本共 348 KB、CSS 34 KB，`cache-control: public, max-age=604800`，`103 Early Hints` 把全部脚本在首字节就排上。它在安卓 6 倍降频下 **FCP 2.33 s**，但主线程有一段 **1.75 s** 的长任务、DOM 3 627 节点 / 420 条 path——客户端比本项目重得多（本项目 778 节点 / 55 path，最长单任务 491 ms）。结论：它的快**全在网络边缘**，渲染不值得抄。
- 本项目真正的大头是 github.io 的 TTFB（本轮同一网络实测 4.35 s，参考站 1.22 s，自家 CDN 短链 0.51 s）。gh Pages 不给设缓存头、不支持 Early Hints，能抄的只有「并行起跑」这一条。
- 改动①：`build_publish.py` 在 `<meta charset>` 后面插一段 kickstart，`localStorage` 无档时立刻 `fetch` boot（CDN 短链，`cache:"force-cache"`）并存 `window.__BOOTKB`；shim 的 `BOOTP` 先吃这份 buffer（`__UZT` 解压 → `JSON.parse`），失败或 7 s 未回才走原来的三路竞速。原来 shim 在 body 末尾，要等 165 KB HTML 解析完（安卓 6 倍降频约 600 ms）才发请求。
- 改动②：`_PRE` 增补手机底图 `relief-m.jpg` 的 `as="image" media="(max-width:900px)"` 预载，不再等 `app.js` 装配完 boot 才设 `<image href>`。
- 实测（线上 v338，6 倍降频）：TTFB 2.26 s → boot 请求 2.34 s、app.js 2.37 s、底图 2.37 s，三路在 TTFB 后 110 ms 内同时起跑（v337 是 boot 晚 714 ms）。`map` 首帧可见 4.09 s（该次 TTFB 抖动）。
- 已知不抄的：`backdrop-filter`（参考站 40 处，安卓上是纯负担）、单文件 200 ms+ 的长任务、以及「脚本拆 12 份」——本项目单脚本 322 KB 的解析在 6 倍降频下约 500 ms，拆分收益小于改造风险，暂缓。
- 回归点：`localStorage` 命中时不该再有 CDN boot 请求（kickstart 会读 `bs3:<build>:data/boot.json` 直接 return）；`curl -sL https://aka.doubaocdn.com/s/zvp8ZMyveY | grep '__BUILD'` 应为 v338。
- v338 入口：`https://aka.doubaocdn.com/s/zvp8ZMyveY`（`fast.html` 181 645 B）。`js/app.js` 与 `data/boot.json` 内容未变，短链沿用 `QqN9WCXsS9` / `eZjtWOBma7`。

## 19 · v339：翻帧不再等「上一帧快照」
- `gotoFrame()` 收尾处原来 `await getSnap(上一帧)` 才 `renderDelta()`（易主提示）。上一帧快照 18–20 KB，走 github.io 一趟 0.3–1.2 s，等于每点一次翻帧都在等一趟网络。
- 改成 `.then()` 异步补：画面立刻收尾，快照到了再把「较前帧 +乙 −甲」写进 `#p-delta`，并用 `curFrame === fid` 防串帧。实测线上 v339 点 4 次：易主提示按帧间真实差异出现/留空（2600→1900 有、1900→1200 无、1200→900 有），无 JS 报错。
- 同步记一笔对照结论（同一网络、安卓 366×800 / dpr3.5 / CPU 降频 6 倍）：
  - 首屏：参考站 TTFB 1.1–1.2 s、FCP 2.3 s；本项目 github.io TTFB 2.3–4.4 s、FCP 2.7–5.0 s；本项目 CDN 短链 TTFB 0.5–0.7 s、FCP 0.9–1.3 s、地图可见 2.47 s。
  - 拖动：本项目 p50 17 ms、>50 ms 帧 0 个；参考站 p50 17 ms、>50 ms 帧 4 个、最长 100 ms。
  - 翻帧：本项目每切一帧一段 250–360 ms 长任务（6 倍降频），回看已看过的帧同价 → 花在 33k 点矢量重栅格，不是 DOM 重建（DOM 缓存无收益，勿再试）。
  - 参考站 DOM 3 627 节点 / 420 path，本项目 778 / 55；它的长任务有一段 1.75–1.87 s。
  - 结论：客户端本项目全面更轻，唯一落后的是托管（Cloudflare 边缘 + `max-age=604800` + 103 Early Hints）。gh Pages 这两样都不给。
- v339 入口：`https://aka.doubaocdn.com/s/HDPZpmvmOH`；`js/app.js` 新短链 `https://aka.doubaocdn.com/s/8ECavJiSR5?gz=1`（149 104 B gz，md5 `4b2a1df931f56f2e1fffa1b3ad275377`）；`data/boot.json` 不变，仍 `eZjtWOBma7`。

## 20 · v340：首帧之前先看见次大陆
- 病根：gh Pages 的 TTFB 抖到 2.3–4.4 s 时，`#boot-screen` 只有一枚法轮 + 标题，屏幕上是一整块羊皮纸空等；用户感知的「打开特别卡」一半来自这段空屏。
- 做法：构建时把 `data/land.json` 用 `_rdp`（eps 0.09）压成单条路径（约 4.2 KB，990 个点、38 圈），墨卡托等比重排到 `viewBox 0 0 366 800`、陆地占屏高 80%，作为 `.bs-land` 线描直接内联在 `#boot-screen` 里——不占网络请求，随 HTML 一起到达。
- 样式：`.bs-land path { fill: none; stroke: rgba(47,39,28,.20); stroke-width: 1 }`，`.bs-inner` 抬到 `z-index: 2`。先试过 fill .085 实心 + 1.045 倍虚线外圈，实机上像灰色板块压屏且虚线像错版，已弃。
- 落点：`index.html` 里 `<!--LAND-STUB-->` 占位，由 `build_publish.py` 的 `_land_stub()` 在写 HTML 前替换；数据丢了就整段跳过（`land stub skipped`），不会构建失败。
- 体积账：`publish/index.html` 167 742 → 176 722 B（+4.2 KB 路径 + 样式）；`js/app.js`、`data/boot.json` 字节未变（md5 仍是 `4b2a…3377` / `405b…7115`），CDN 短链全部沿用。
- v340 入口：`https://aka.doubaocdn.com/s/xdtszVpebF`（`fast.html` 186 252 B，md5 `e8cfeb1b3d68cc16cdac8ca576c98317`）；v339 入口 `HDPZpmvmOH` 起作废。
- 线上核对：`__BUILD = "v340"`（`2586dfd`），200 ms 截图已有次大陆线描，6 s 后地图正常出图、无 JS 报错。

## 21 · v341：把「换一帧重画整块屏」钉在视口里
- 先把账算清（6 倍降频、安卓 366×800 / dpr3，CDP `Performance.getMetrics` 单次换帧增量）：任务 560–640 ms，其中脚本 27–45 ms、布局 154–176 ms、样式 53–74 ms，剩下约 300 ms 是重绘。
- 逐个关层验证：关底图、关区内界、关标签、关面填充、甚至 `#atlas` 整层 display:none（这一项把任务降到 242 ms，说明地图那 330 ms 全花在重绘上）——单独关任何一层几乎不减，因为一改就是一整块合成层重画，跟谁变了无关。
- 于是把重画范围钉死：`#atlas { contain: paint }`、`#viewport-frame { contain: paint }`。交错 A/B 各 4 次（同一页面内切 inline style，避两次启动漂移）：开 311 ms / 关 415 ms（中位，换帧到下一帧上屏，rAF×2 计）。线上 v341 连翻 3 帧无报错、图层正常。
- 顺手证伪两条：① 翻帧时把标签避让（`declashLabelsNow`）延后 160 ms 再算，实测 335 ms vs 337 ms——不在关键路径上，改动已回退，不留无效代码；② 软光栅（`--disable-gpu`）与硬光栅的长任务几乎一样 [271,52,245,244,304,73,190] vs [243,57,217,249,313,74,168]，说明这不是 GPU 问题，是重绘面积问题。
- 仍未动的：换帧那 300 ms 是「整块屏幕重画」的物理下限，唯一能压下去的路是换成分帧位图（canvas 预栅格 + 每帧只贴一张图），等于重写地图渲染层，没有做。
- v341 入口：`https://aka.doubaocdn.com/s/xN9agbkXAV`（`fast.html` 186 289 B，md5 `2ab2ad0d…`）；`js/app.js`、`data/boot.json` 未变，短链沿用 `8ECavJiSR5` / `eZjtWOBma7`。

## 二十二、v342 首屏内联海报（2026-12-16）

- 起点：启动屏之后要等 `boot.json`（gz 186 KB）才出图，国内手机上是 2–4 s 空白/品牌画。做法是「先给一张已经画好的地图」，但**不能是独立文件**。
- 教训一（v342 第一版）：55 KB 独立 `poster-366.webp` + `fetchpriority=high`，限速（150 ms 延迟 / 1.4 Mbps）逐时刻取证显示 2000 ms 前仍是启动屏、3000 ms 才见海报——海报和 `boot.json` 抢同一条带宽，等于没提前。LCP 还从 1156 ms 变 2592 ms（统计对象从启动屏换成了海报本身）。已撤。
- 教训二：启动屏淡出 `.55s`，淡出期间启动屏文字叠在真图上，出现重影（`is-done` 有 `transition: opacity`）。改为**瞬时摘除**（`style.transition="none"` 后直接 `removeChild`），不再有重影。
- 现行方案：把海报缩成 320×563 WebP q52（9.3 KB）→ base64 内联进 `index.html`（12.6 KB 字符），**随 HTML 到达，不发第二个请求**。`#map-poster` 作为 `#svg-stage-wrap` 首子节点垫在 `#atlas` 下；`js/app.js` ready 回调给 `is-gone`，620 ms 后移除。桌面 ≥900 px 直接 `display:none`。
- 限速复测（4 倍降频 + 150 ms / 1.4 Mbps）：`#boot-screen` 600 ms 前已摘、海报同时可读；1 s 时已是带浮层与标签的完整地图；无重影、无报错。
- 代价与结论：HTML 从 175.0 KB 涨到 186.5 KB（+12.6 KB 内联字符），换来慢网下第一屏立即可读。`assets/poster-366.webp` 已删，`build_publish.py` 资源白名单同步回两图。
- ⚠️ aka CDN 的坑（本次踩到）：HTML 不能按 `.gz` 上传——`content-type` 会是 `application/gzip`，浏览器直接当附件下载。**顶点文档必须传原文件**（`publish/fast.html`，`text/html`）；只有 `js/app.js`、`data/boot.json` 这类由 shim 自己解压的资源才走 `?gz=1`。
- v342 产物：`js/app.js` gz 149 132 B md5 `08fb64c5b3109e8b9a73ae3a513986d4` → `https://aka.doubaocdn.com/s/GyTmPecViR?gz=1`；`data/boot.json` 未变，沿用 `eZjtWOBma7`。
- v342 入口：`https://aka.doubaocdn.com/s/13noG8IvkQ`（`fast.html` 200 455 B，md5 `d0fed109…`，`text/html`）。

## 二十三、v343 标签节点池：翻帧不再重建 DOM（2026-12-16）

- 对照做法：把参考站 `jiangshan-map-epp` 的翻帧成本量出来——同一台机器、366×800 / dpr3 / 6 倍降频，点它的 `#act-step-next`，长任务只有 **58 ms**（`PerformanceObserver longtask`），rAF×2 也是 60 ms。我们原来是 **229–245 ms 一段长任务**。差的不是数据量（它有 407 个 path、3 634 节点，我们 21 个 path、778 节点）。
- 差异定位：它的 JS 全站只 `createElementNS` 一次，换帧只改属性；我们每帧 `innerHTML=""` 把 `#gl-labels`、`#gl-markers`、`#gl-region-labels`、`#gl-rivers`、`#gl-sites` 全部销毁重建，上百个带白边描边的 `<text>` 插入一次就是一次布局。
- 改法：加 `TPOOL` 节点池（`keepNode/hideUnused`），`renderLabels` 里地名 `<text>` 与 6–8 个圆点按 `polity.id` 复用，没用的只 `display:none` 不删除；`renderPolities` 开头那两句 `lg.innerHTML=""` 删掉（之前池子被这句当场清空了，白改）。
- 效果（同一基准，4 次交错中位）：换帧 **415 ms → 320 ms**，再做「四次强制重排合并为一次」后 **280 ms**，一整轮下来约 -32%。翻帧 4 次再退 3 次，标签数、圆点数、年份全部回到原位，无报错。
- 顺手证伪（都已回退，别再试）：`shape-rendering:optimizeSpeed`（434 vs 422）、`text-rendering:optimizeSpeed`（434）、两者同开（413）、`#atlas{will-change:transform}`（400，反而更差）、`#svg-stage-wrap{will-change:transform}`（330）、关暗角 `::after`（340）、`#relief-img{display:none}`（346，底图不参与）、整层 `#gl-labels` 隐藏（336）、整层 `#gl-polities`+`#gl-labels` 全关（395，反倒更慢）。结论：这 250–280 ms 不在某张图层上，是整块 SVG 矢量区域重新栅格 + 样式重算的固定成本。
- 还差的一截（对照结论，明写在这）：参考站 58 ms 是因为它一帧里真正变的东西极少；我们每帧换的是一整套政权面。要把这 280 ms 也压掉，只剩「离线把 28 帧各预渲染成位图、翻帧只换一张图」这一条路（内存约 14 MB/帧，需要 LRU 只留 3–4 帧），属于换渲染层，未做。
- v343 产物：`js/app.js` gz 149 361 B md5 `18671e7dccdd1485035ba8b2b365ea8c` → `https://aka.doubaocdn.com/s/cJ3bCdNrpz?gz=1`；`data/boot.json` 沿用 `eZjtWOBma7`。
- v343 入口：`https://aka.doubaocdn.com/s/KPUxU1pSJr`（`fast.html` 200 455 B，md5 `de2cc6f6…`）。

## 24 · v345（2026-12-16）手机交互体检与修复

背景：用户明确「深度测试所有平台交互问题、排查一切问题并解决」。在 320×568 / 366×800 / 414×896 / 640×320 / 768×1024 / 1280×800 六档，用 Playwright（Chromium + CDP 触摸、4× CPU 限速）逐项跑交互，逐条修。

### 查出来并修掉的（都是真 bug，非猜测）

1. **语言菜单三行全被转成天城文**：`hiSweep(document.body)` 会把整页拉丁文本节点转写成天城文，`EN / English / 中文` 一起中招 → 印地语界面下「中文」显示成「चीनी」，不懂天城文的人找不到自己那行。改法：`hiSweep` 跳过 `#lang-menu` 子树；菜单文案固定为各语言本名（देवनागरी / English / 中文），不再随界面语言翻译。（用户原话：「想调中文 人家看得懂么」——现在谁进来都认得自己那行。）
2. **「⋯」更多菜单超出屏幕且不能滚**：366×800 下实测高 855 px，底部约 400 px 在屏外。CSS 加 `max-height: calc(100dvh - 78px); overflow-y: auto; overscroll-behavior: contain`。图层浮层同样处理。
3. **两个浮层能同时开着**（图层 + 更多），小屏互相遮。改为互斥，并支持点地图收起。
4. **手机搜索要点两下**：圆钮态点开只加 `is-open` 不聚焦，键盘不弹。改为点开即 `focus()`（90 ms 后），一次点开就能打字。
5. **点地图上的国家，抽屉打不开**：`grp` 的 click 先 `openPanel()`，同一次点击冒泡到 `svg` 的「点空白关抽屉」，立刻又关掉——手机上政权抽屉只有底部按钮一条路。改为：命中 `#gl-polities/#gl-sites/#gl-markers/#gl-passes` 时不再关闭。
6. **「存下这一帧·图片」点了没反应**：`exportFrameImage()` 里引用未定义的 `ox`，必报 `ReferenceError: ox is not defined`（被 catch 吞掉只弹「导出失败」）。改为统一走 `vbBox()`（按 meet 规则给出 ox/oy/sc），并补上纵向留白项。
7. **存出来的图没有地形**：底图走 aka CDN，那边不发 CORS 头，`fetch` 必被挡。改为先取同源 `assets/relief-m.jpg`、`assets/relief.jpg`，失败再回 CDN。实测 PNG 从 293 KB → 809 KB（地形进来了）。
8. **横屏初始取景只剩中间一条**：`portrait = r.width < 700` 把横屏手机也算竖屏，套了「推近 1.2 倍 + 顶部下压」。640×320 实测地图区只有 640×193，南北被裁。改 `portrait = r.width < 700 && r.height >= r.width`；宽扁窗（aspect > 2.2）改按整幅高度取景，开局落到刚好装下的 k。
9. **横屏抽屉盖掉整张地图**：底部 60% 抽屉在 320 高的屏上几乎铺满。新增 `@media (max-width:900px) and (orientation:landscape)` → 右侧抽屉（宽 min(52%,430px)，全高，translateX 进出）。
10. **抽屉没有可见的关闭入口**：原来只能点地图空白收，抽屉占大半屏时点不到。新增右上角 `✕`（`.pane-close-x`，仅 `pane-open` 时显示）+ 头部下滑 70 px 关闭手势。
11. **缩放下限锁死 k=1**：小屏初始 k=1.2，等于缩不回去。新增 `minK()`（按图幅与视口算「刚好装下」），`zoomAt`/`animateZoom`/双指/URL 视图四处下限改用它。
12. **双指捏合会触发浏览器页面缩放**：`viewport` 加 `maximum-scale=1,user-scalable=no`，`#atlas` 及其子元素 `touch-action: none`。实测 `visualViewport.scale` 恒为 1，捏合全部交给地图。

### 回归验证（线上 v345，366×800，安卓 UA）
- 语言菜单三行本名 ✅；中文模式 `lang=zh`、年份「前 3300 — 前 1300」、地图标签零天城文残留 ✅
- 点政权 → 抽屉 `pane-open` + `✕` 可关 ✅；点海面空白 → 收起 ✅
- 存图 → `sindhu-f_harappa_2600.png`，带地形 ✅
- 翻帧 4 次时间轴 50→95→119→143 ✅；播放 3 s 推进 ✅；双击放大 1.74→2.755 ✅
- 4× CPU 限速下翻帧同步 JS 61–85 ms ✅
- 控制台零 error、零 pageerror ✅

### 已知未做（内容层，非交互）
- 抽屉正文里印地语段落后紧跟英文原段（这些帧缺 `desc_hi`），双语混排看着像没翻完；补齐需要逐帧写 28 段印地语，属内容工程。
- `fast.html`（秒开入口）本轮重新生成上传：`https://aka.doubaocdn.com/s/TDxQd31FRe`
- app.js 新短链：`https://aka.doubaocdn.com/s/lLOs3UCjq6?gz=1`（149 854 B，md5 `9eedf32bbcf04532379e6518f2064a55`）

## 25. v346：按参考站口径做换帧解剖，四处重活改成一次建/纯算式

### 对照方法（这次有数字）
同一台机器、同一套 Playwright + 系统 chromium，两边都开 `Emulation.setCPUThrottlingRate(4)` 模拟中低端安卓，预热两帧后连点 4 次「下一帧」，量 `click → 第一个 rAF`：

| 视口 | 本项目 v345 | 参考站 | 差距 |
| --- | --- | --- | --- |
| 366×800 | 168–200 ms | 21–43 ms | 约 5–8× |
| 1280×800 | 480–800 ms | 25–50 ms | 约 15–20× |

进一步用 `Performance.getMetrics` + DOM `MutationObserver` 拆开：

- 我们一次换帧 **439 个 DOM 变更**（其中 `#p-events` 92、`#gl-events` 89、各种 `transform` 属性 70+）；参考站同样动作只有 **51 个**，地图部分只动了 2 个 `<g>`。
- 4× 降频下我们 `LayoutDuration` 0.95–1.1 s / 28–43 次布局，`ScriptDuration` 只占 0.1 s——**卡在布局与重绘，不在 JS 计算**。
- 把 `#chronicle-pane` 隐藏后布局从 0.99 s 掉到 0.18 s；把 `#viewport-frame` 隐藏后整步只剩 20–28 ms，说明代价集中在 SVG 内容本身。
- 单独隐藏地形图、政权层、标签层、海纹任一项都几乎不减耗时——不是某一层的锅，而是「改动节点数量」本身决定 SVG 几何重解次数。

### 这一版改了什么
1. **史迹层（`#gl-events`）**：原来每帧 `innerHTML=""` 再重建四十来个带监听器的 `<g>`。现在按「断代 + 语言 + 窄屏系数」建一次，换帧只改 `.is-now/.is-recent/.is-off` 三个 class 和当前点半径；脉圈/芯/序号常驻 DOM，由 CSS 控制显隐。
2. **右侧编年栏（`renderPanel`）**：新增 `RP_KEY`（断代 + 语言）判定，同断代翻帧只走 `updatePanelFrame()`——更新帧注文本、事件高亮和地图气泡，长文 `ESSAY`、事件列表、人物/引文/世界线一律不动。原来每翻一帧就整块重写一遍。
3. **`pane-fade` 重放**：只在切断代时重放，不再每帧 `void offsetWidth` 强制全页重排一次。
4. **标签避让（`declashLabelsNow`）**：原来是四组两百多个节点逐个 `getBoundingClientRect`（每个都重算 CTM），现在改成纯算式——位置取 `dataset.lx/ly`、缩放取 `transform` 里的 scale、宽度按字符数 × 字号估、容差按 `ROOT_A` 换算，不再碰布局。
5. **`rootScaleA()`**：按 `transform.k` 缓存，不再每次调用都量 `#atlas` 的宽度。
6. **气泡定位（`positionPlayhead`）**：轨道几何与气泡宽度缓存，去掉了「写 left 再读 offsetWidth」的强制重排。
7. **属性写入去重**：标签 `transform`、圆点 `r` 只在值真的变了才写，避免把七十来个 SVG 节点每帧全标脏。
8. **功能对齐参考站**：`Shift + ←/→` 以十年为单位步进（与逐帧的方向键并存）。

### 结果
- 一次换帧的 DOM 变更从 439 降到 300 上下（换算页是同一档屏、同一帧序）；`LayoutDuration` 从 0.95–1.1 s 降到 0.75–0.85 s（4× 降频）。
- 366×800 换帧 155–190 ms，1280×800 稳定在 480–650 ms（降频口径）。
- 线上两档屏连翻 3 帧、播放、倍速、存图、语言菜单、控制台零 error 全部通过。

### 还没做的（差距的真正来源）
参考站快的原因不是「代码更聪明」，而是**换帧只替换 2 个 `<g>`**：它的每帧版图是整块预生成节点，翻帧等于换一块，SVG 几何只解一次；我们是把四十来个政权的 `d`、标签位置、站点位置逐个改到活节点上，改动数量就是重解次数。要把 366 上的 170 ms 压到 40 ms 一档，需要改架构：**按帧把「政权 + 标签 + 站点 + 史迹」烘焙成一个 detached `<g>`，缓存后整块 `replaceChild` 换入**（每人 28 帧，内存按 LRU 留 3–4 帧）。这是下一步的大改，不是补丁级调整。

- v346 app.js 新短链：`https://aka.doubaocdn.com/s/9mGx7p4596?gz=1`（150 641 B gz，md5 `7be6375a981f194fddf371259d58387e`）
- v346 秒开入口：`https://aka.doubaocdn.com/s/UrblPxbWRU`

## 26. v347：先纠正量测口径，再谈优化（2026-12-16）

### 上一节的数字被打脸了
第 25 节报「366 档换帧 155–190 ms」，实测口径有污染：**预热不足**。等启动后那批后台活（快照预取、彩条、区域名）做完再连翻，同一档屏同一按钮是：

| 档屏 | 本项目（预热 5 s，4× 降频） | 参考站 |
| --- | --- | --- |
| 366×800 断代内翻帧 | 37 / 39 / 43 / 44 ms | 22 / 32 / 35 / 27 ms |
| 366×800 跨断代翻帧 | 130 / 149 ms | 27 / 43 ms |
| 1280×800 | 213–570 ms | 23–62 ms |

**结论一：手机端断代内翻帧已经到参考站一档（差 10 ms 上下），之前报的 170 ms 里有一百多毫秒是冷启动。**
**结论二：真正剩下的坑只有「跨断代」那一步，以及桌面档。**

### 这轮改了什么
1. 跨断代时右栏整块重写（长文 + 事件 + 人物）不再抢在画面之前：`setTimeout(run, 64)` 放到两拍之后（`requestIdleCallback` 试过，它会在同一帧绘制前就跑，等于没让开；`setTimeout(0)` 同样抢在 rAF 前面）。
2. 面板渐显的类切换挪进 rAF，去掉 `void offsetWidth` 强制重排。
3. 实测：手机跨断代 147/171 → 130/149 ms；断代内 37–44 ms。

### 桌面为什么还是 200–570 ms（已定位，未修）
1280 档把整个右栏从 DOM 里摘掉，同一步立刻从 240–570 ms 掉到 **17–179 ms**。这跟「右栏内容长」无关——单独藏 `#p-desc`、藏 `#p-events`、两个都藏、给右栏加 `contain:layout paint`、把 `#p-desc` 也隔离、把右栏改成绝对定位，全都只挪动 10–80 ms。是**右栏这个盒子的存在本身**让地图每次 DOM 改动都带出一轮全文档排版。下一步试「右栏移出主网格、改用独立 compositing 层 + 固定宽高」，不是调 z-index 能解决的。

### 下一刀（架构级，未做）
跨断代 130 ms = 十来个图层一起重建（政权 4–8 块、标签 12、河 18、地形 18、站点、史迹 88 点）。要压到 40 ms 以内只有一条路：**下一断代整块预烘焙成 detached `<g>`，空闲时建好，换断代时 `replaceChild` 一块换入**，LRU 留 3 帧。这是第 25 节写的同一结论，v347 只是把它从「怀疑」变成「只剩这一条」。

## 27. v348：不是排版贵，是「量尺寸」贵（2026-12-16）

### 这次怎么找到的
前几轮一直在猜（藏图层、去滤镜、加 contain），靠藏着测。这轮换了办法：**CDP `Profiler` 采样**，采样间隔 100 µs，4× 降频下点一次「下一帧」，按 self-time 排序。为了拿到真函数名，另起了一个 `/tmp/dbgsite`（把 index.html 里的 CDN 短链抹掉、`js/app.js` 换成未压缩源码），否则采样里全是 `$n`/`so` 这种压缩名。

头一轮结果就很清楚了：

| 档屏 | 第一名 | 第二名 |
| --- | --- | --- |
| 1280 桌面 | `get offsetWidth` 21% | `so` 14% |
| 366 手机 | `viewGeom` 10.8% | `inject`（政区路径）8.3% |

### 病根：`viewGeom()` 里每次强制布局
```js
function viewGeom() {
  const W = (svg.clientWidth || 1) * RASTER;   // 强制布局
  const r = wrap.getBoundingClientRect();      // 再来一次
}
```
它算的是 `clientWidth / getBoundingClientRect`——**每调一次就把整篇文档排一遍**，而换一帧里气泡定位、比例尺、标签定位全走它，一次换帧调几十上百次。桌面 1280 宽、右栏又是长文，单次强制布局就是十几到几十毫秒，叠起来就是那 200–500 ms。之前「把右栏 remove 掉就快」不是右栏本身慢，是**每一次强制布局都被右栏撑贵了**。

`_geoDirty / _geoCache` 这套变量其实早就写好摆在那儿，`viewGeom` 从没用过——一直是个空壳。

### 改了两处
1. **`viewGeom()` 结果缓存**（`_vgCache/_vgDirty`），只在布局真变时重算：`window.resize` 已置脏，另加 `ResizeObserver` 盯 `#svg-stage-wrap`，抽屉开合、右栏折叠、横竖屏都能收到。
2. **RO 里比对内容盒尺寸再置脏**。第一版无条件置脏，结果气泡/标签改高度也会惊动 RO → 换一帧白算一次几何，手机档仍占 10%（采样里 `viewGeom` 还赖在榜上）。加了宽度/高度差 0.5 px 的门槛后这一项才真的消失。
3. 顺手：`updateScaleBar()` 在 `transform.k` 没变时直接返回，不再每次重算公里数。

### 结果（366×800、1280×800，4× 降频，预热 5 s，连点 8 次下一帧）
| 版本 | 366 手机 | 1280 桌面 |
| --- | --- | --- |
| v347 | 130 / 149 / 37 / 39 / 43 / 44 | 205–320 |
| **v348** | **7 / 2 / 148 / 76 / 19 / 36 / 15 / 36** | 188–319 |
| 参考站 | 22–43 | 23–62 |

手机档断代内已经稳定在 **7–40 ms，比参考站还快**；跨断代那一步 76–148 ms 依旧是十来个图层一起重建，等架构级预烘焙。
**桌面档没解决**：采样里 `positionEventBalloon` 仍占 20%、`(program)` 占 50%；但把气泡整个藏掉没变化，把右栏藏掉能掉到 140–160 ms，而 `contain:paint` / `will-change:transform` / 独立合成层都复现不出这个差距。这一项留到下轮用「右栏移出主网格 + 固定宽高」再试。

### 回归
手机档：双指放大到 3.6×、缩回 1.05×、拖动、复位镜头、中/英/天城文三语切换、抽屉正文 528 字、比例尺跟随缩放（200 क्म → 500 क्म）全部正常，零 error；桌面：折右栏与改窗宽后 viewBox 与比例尺跟着重算，零 error。

- v348 app.js 新短链：`https://aka.doubaocdn.com/s/VN76TSzShM?gz=1`（150 913 B gz，md5 `2392bb0c8244e74b38bf88a2a223901c`）
- v348 秒开入口：`https://aka.doubaocdn.com/s/NH2FxGvvTg`

## 28. v349：补上参考站有、我们缺的「首次上手引导」（2026-12-16）

### 这轮先做了两件核对
1. **首屏不慢**：同一台机、手机档 4× 降频 + 4G 限速（80 ms RTT、1.6 Mbps），本项目开机遮罩消失 190–200 ms、FCP 676 ms；参考站 1.2–1.5 s、FCP 2.0–2.3 s。首包这条路我们已经赢了，问题从来在换帧手感，不在打开速度。
2. **控件差异**：把两站的 `[id]` 全抓下来做差集。参考站有、我们没有的：`act-locale-hant`（繁体）、`act-douyin-qr`（二维码入口）、`act-expand-genealogy`（世系）、`act-music`（配乐）、`gesture-guide`（首屏手势引导）、`chk-*` 那套细分图层（铁路/驿站/走廊/行省/聚落，我们没有对应数据）。

### 这轮做的：手势引导
参考站的 `gesture-guide` 是给第一次上手的人讲「怎么动这张图」，我们一直没有，窄屏用户第一次进来只能自己摸。现在补上：

- 只在窄屏出（`@media (min-width:700px)` 直接 `display:none`），只出一次（`localStorage: bs3-guide-v1`）。
- 三条：单指拖动、双指捏合＋双击、底部条拖年份＋▲▼换帧；文案走 `L3()`，天城文/英文/中文三语俱全。
- 图标用内联 SVG 描边（不依赖字体，安卓各家 emoji 字体不一样），卡片沿用宣纸底＋朱砂按钮的既有视觉。

**踩到的坑（记下来）**：一开始用 `window.innerWidth >= 700` 判断要不要弹，结果手机永远不弹——首屏那几十毫秒里 viewport meta 还没生效，`innerWidth` 读出来是 980。改成「JS 不判宽窄、只管创建，宽窄交给 CSS 媒体查询」，一次就对了。另外 `maybeShowGuide()` 原来挂在 `ready` 事件后 1100 ms，实测手机上 6 s 才轮到（主线程被快照预取占着），改成 600 ms 并在创建前判重。

线上实测：正式站 1583 ms 出现、秒开入口 1286 ms 出现；点「开始看」后翻两帧正常（सिंधु सभ्यता → वैदिक युग），零 error；桌面 1280 不出现。

- v349 app.js 新短链：`https://aka.doubaocdn.com/s/O0ENZNmTN5?gz=1`（151 676 B gz，md5 `169e7ffd0bbc9fb5d56ac8537bd484f0`）
- v349 秒开入口：`https://aka.doubaocdn.com/s/jrSUFiB1v8`

## 29. v350：补上「繁體中文」第四档语言（2026-12-16）

参考站的语言菜单里有 `act-locale-hant`，我们只有天城文 / English / 中文三档。这轮把它补齐，做法是**不复制数据、不做第二套文案**：站内正文与 `data/` 全是简体，选繁體时在渲染完做一次「词表优先、字表兜底」的即时转换。

### 三张表，21 KB
- **字表**（`HANT_C`，1125 对，约 6.7 KB）：把站内出现过的 3123 个汉字逐字喂给 opencc `s2t`，留下会变形的 1125 个，串成「简繁简繁…」两列，运行时两两入 Map。
- **词表**（`HANT_P`，1110 条，约 17 KB）：逐字映射一定会错的地方，靠它兜。生成办法是把全站 75 万条中文串先整串过 opencc、再逐字过字表，两个结果逐位比对，把有差异的位置回推成 2–3 字片段；只收「逐字映射会错」的（`制度`↔`製度`、`上游`↔`上遊`、`德干`≠`德幹`、`王后`≠`王後`），其余丢掉。
- 再加一份手写白名单，专治历史地理里最容易被机器译歪的几组：`德干` 保 `干`（不是 `幹`）、`制度/控制/限制` 保 `制`（不是 `製`）、`制陶/制革/复制` 用 `製/複`、`干燥` 用 `乾`、`公里/英里/斯里/德里` 保 `里`、`上游/中游/下游` 保 `游`、`王后/太后/皇后` 保 `后`。

生成时踩过的三个坑，记下来免得重犯：
1. **按字符下标对齐会串位**。opencc 偶尔不是等长替换，一旦 `len(s) != len(t1)`，下标就对不上，于是生成出 `钟。|，家:，傢` 这种鬼规则。后来强制 `len(s)==len(t1)==len(t2)` 才参与比对，乱规则全消失。
2. **只用 `s2twp` 会把台湾用词一起搬过来**（`十进制`→`十進位`、`系统`→`繫統`），历史地图里全是噪声，改用 `s2t` 纯字形/词组。
3. **词组规则会压掉单字规则**。早期有 `河上游|河上遊` 这种三字规则，优先级高于 `上游|上游`，于是「恒河上游」被译成「恆河上遊」。修法是：`游/里/制/干/布/夫` 这些歧义字直接从字表里摘掉，只由词表决定，词表里也只留人工确认过的写法。

### 接线
- `LANG` 允许 `hant`；所有「是不是中文」的判断统一走 `Z() = LANG==="zh" || LANG==="hant"`（原文件里 151 处 `LANG === "zh"` / `LANG !== "zh"` 一次性换掉），所以数据取值、年份写法、面板分支全部复用简体那一支，只在渲染后多一步转换。
- 转换出口三处：`renderPanel` / `updatePanelFrame` 结尾扫右栏；`gotoFrame` 收尾扫图面与时间轴（`hantRefresh()`）；`applyLang` 收尾整页扫一次。
- 异步补进来的文字（时间轴刻度、断代按钮文案、`buildRivers` 慢到的河名、抽屉长文）靠 `MutationObserver` 兜：按帧合并，地图层只置一次脏标记整层扫，不逐节点走树，避免每帧多出几十次遍历。
- 两处不在 DOM 里的中文：CSS 里写死的折叠图例标题 `content:"图例"`，用 `html.is-hant` 单独给一份 `圖例`；手机底栏 `#ms-evt-lbl` 在 HTML 里写死成天城文（中文档其实也一直是错的），这次一并在 `applyLang` 里按语言给值。
- `documentElement.lang` 写 `zh-Hant`，URL 与分享链接都保留 `lang=hant`（原来分享按钮会把非中文一律写成 `en`）。

### 实测
- 换帧耗时（同机 4× 降频，点击→两帧后，8 次中位）：手机 366×800 简体 172.5 ms / 繁體 173.0 ms；桌面 1280×800 简体 985 ms / 繁體 1053 ms（桌面这档本来就受右栏绘制拖累，差异在噪声内）。**转换本身没有可测成本**——`toHant` 带 6000 条结果缓存，同一串只算一次。
- 线上正式站 `?lang=hant`：`html.is-hant` 已挂、`lang="zh-Hant"`、菜单四行（देवनागरी / English / 中文 / 繁體中文）、时间轴十四个断代全部繁体（吠陀時代、十六大國、戒日與遮婁其、三國爭衡、德里蘇丹國、莫臥兒帝國、馬拉塔與英印、英屬印度）、右栏长文与图面标签（亞穆納河、納爾默達河、德干高原、孟加拉灣）全对，零 error。
- **秒开入口拿不到 `lang` 参数**：aka 短链 302 到签名地址时把 query 丢了，所以从短链进默认还是天城文，需要用户自己点一下菜单第四项。这一点没法在页面侧修。

- v350 app.js 新短链：`https://aka.doubaocdn.com/s/lQiIpZPsp0?gz=1`（167 257 B gz，md5 `ff2b711c095390a6824fecbf2e5c096f`）
- v350 秒开入口：`https://aka.doubaocdn.com/s/PXVlXDx5UL`

## 30. v351：桌面「手机扫码」入口 + 繁體字形归一（2026-12-16）

参考站的「⋯」里有一枚抖音名片二维码（`act-douyin-qr` + `douyin-qr-popover` + 大图查看）。它做的是「扫码关注作者」，我们没有抖音号可挂，但这个位置该有东西：**把这张图递到手机上去看**。于是做成一枚「手机上看 · 扫码」，内容是正式站地址。

### 二维码为什么指向正式站，不指向秒开短链
秒开短链（aka CDN）两点不合适：一是**七天过期**，每周刷一次就得重出二维码，贴在哪儿都会失效；二是它 302 跳到签名地址时**会把 query 丢掉**（v350 已经踩过：`?lang=hant` 从短链进不去）。所以二维码固定写 `https://jk150531.github.io/bharat-map/`，永久有效，四语切换、分享、搜索都在。

### 怎么做的
- 二维码**离线生成成 `assets/qr-phone.svg`**（3.1 KB，33×33 模块，纠错等级 M），用 `qrcode` 库把矩阵按行合并成「横向连格」的 path，`shape-rendering:crispEdges` 保证小尺寸不糊。构建时只做文本内联，`build_publish.py` 不依赖构建机装 qrcode——换台机器也能出包；缺这张 svg 时会打一行警告，页面只是少了图，不会挂。
- 入口放在「⋯」菜单里（`#btn-qr`），点开是 `.qr-popover`：白底图版 + 一句「用手机相机扫一下，不用装任何东西」+ 一句「手机上双指缩放，这边窗口不受影响」。点地图、点浮层外、按 Esc 都收，和图层、更多菜单那两层的规矩一致。
- **手机上直接 `display:none`**（`@media (max-width:699px)`）：自己扫自己没意义，还白占菜单位置。
- 一切都走既有三语属性（`data-en`/`data-hi`），繁體交给 `hantSweep` 自动转，不需要为二维码单独写文案表。

### 繁體字形归一
v350 用的是 opencc `s2t`，它给的是**老字形**：`爲`、`裏`。臺灣通行写法是 `為`、`裡`。这次在 `hantInit()` 建表的最后加一道 `_tidy()`，只改**映射结果**（字表值、两字/三字词表值），键不动——于是 `成爲 → 成為`、`稱爲 → 稱為`、`這裏 → 這裡` 一次全对，`为` 这个键仍然指向 `為`，重复转换结果稳定。

### 实测（线上）
- 正式站桌面 1280：`#btn-qr` 可见 → 点开浮层 232×271 px → Esc 收起、点地图收起、点 × 收起，三条路径都通；`aria-expanded` 跟着变；打开扫码时「⋯」菜单自动收起（两层不叠）。
- 把浮层里的二维码截图用 OpenCV `QRCodeDetector` 解，读出 `https://jk150531.github.io/bharat-map/` —— 不是「看起来像二维码」，是真能扫。
- 手机 366：`#btn-qr` 计算样式 `display:none`，更多菜单其余十八项布局不变（截图核对）。
- 繁體 390：右栏正文与编年面板里 `爲`、`裏` 残留数为 **0**（改前同一段有 13 处 `爲`）。
- 秒开入口 `https://aka.doubaocdn.com/s/bdVVrxU1Yq` 为 v351，`qr-plate` 已内联。
- 全部页面 `pageerror` 为空。

- v351 app.js 新短链：`https://aka.doubaocdn.com/s/YYUVyP6tc9?gz=1`（167 427 B gz，md5 `a7262cc632db027ebb69ddf9856eb28c`）
- v351 秒开入口：`https://aka.doubaocdn.com/s/bdVVrxU1Yq`
- 新增资源：`assets/qr-phone.svg`（3 163 B）

## 31. v352：背景「梵音」——Web Audio 现算，不带一个音频文件（2026-12-16）

参考站工具栏里挂着一组古琴曲（`act-music` + `act-music-next`，切下一首）。我们手上没有可用的授权音频，两条路：找一段来路不明的 mp3 塞进 CDN，或者现算。选了后者——印度这张图配的是坦布拉（tanpura）连续低音 + 西塔琴式拨弦，这类东西本来就是「几个正弦 + 一段噪声」能算出来的，比压一段 128 kbps mp3 更省流量，也不用为版权发愁。

### 声音怎么来的
- **坦布拉 drone**：三条三角波（Sa / Pa / 高八度 Sa），各自过 760 Hz 低通，再被 0.05–0.08 Hz 的 LFO 缓慢推拉音量——听感是「一直在响，但听不出周期」。增益 0.028 / 0.019 / 0.010。
- **拨弦**：Karplus-Strong。取 `sr/f` 个采样做环形延迟线，塞一段白噪声，然后逐点取相邻均值乘 0.9965 衰减回写，得到带弦味的余音。每 1.1 s 掷一次骰子，三成空拍、偶尔翻高八度，音高从一个「拉格」音阶里挑：晨曲 भैरव（S, k-Re, G, M, P, k-Dha, N）、夜曲 मालकौंष（S, k-Ga, M, P, k-Dha, k-Ni），92 s 轮换一次。
- **空间**：不走 impulse 文件的 convolver，一条 0.31 s、反馈 0.27 的延迟当回声，湿声 0.2。
- **铜钟**：每 34 s 一次，三个正弦分音（1 / 1.005 / 1.51 倍）各带 6.5 s 指数衰减。
- 主输出 0.9 增益再过 3.4 kHz 低通，实测 RMS 约 0.021（≈ −34 dBFS），是背景声不是主角。

### 交互
- 头部「图层」右边一枚 `#btn-music`，默认 **不响**（浏览器本来就禁止自动播放），点一次起、再点停，`aria-pressed` 跟着变。
- 手机 366 宽下只留图标（`#t-music` 隐藏），实测头部 `scrollWidth == clientWidth == 366`，没有把「⋯」挤出去。
- 切到后台直接收声：安卓上挂着的 AudioContext 会一直转，费电。
- 不在 `localStorage` 里记开关：记了也没用（下次进来照样是静音态），反而会出现「按钮说在放、其实没声」。

### 验证时抓到的一个真 bug
第一版 `Karplus-Strong` 的循环写成 `for (i = N; i < n; i++) d[i] = (d[i-N] + d[i-N-1]) * 0.5 * damp`。`i = N` 时 `d[-1]` 是 `undefined`，`undefined * 0.5` 得 `NaN`，而 `NaN` 会顺着延迟线把后面每个采样点全污染掉——整条拨弦变成静音，还看不出报错。
发现它纯靠仪表：`AnalyserNode` 采 RMS，启动后 0.7 s 还有 0.015，1.4 s 后变成 `NaN` 且不再恢复。对着日志把 `pluckBuf` 单独拎出来重跑才定位。修法：`d[N] = d[0]`，循环从 `N+1` 起步。修完 RMS 稳定在 0.020–0.026。

这也顺带复现了一遍老坑：**同一个 BUILDNO 重复构建，页面会从 `localStorage` 读旧 JS**（`bs3:v351:js/app.js`），本地调试时“改了没效果”十有八九是这个。这轮加了 `window.__musVer` 当标记，测试脚本先认版本再量数据。

### 线上实测（v352）
- 桌面 1280：`__musVer 3`、点开后 `ctx.state = running`、RMS 0.0247 → 2.5 s 后 0.0259、`raga = भैरव`；再点一次 `on=false`、`aria-pressed=false`、RMS 落到 3e-05。
- 手机 366：点开同样 `running`，头部不溢出（366/366）。
- 繁體 390：`#btn-music` 的 `title` 被转成「播放 / 暫停背景梵音」，标签「梵音」。
- 秒开入口：v352，`bharatMusicState` 存在。
- 全部页面 `pageerror` 为空。

- v352 app.js 新短链：`https://aka.doubaocdn.com/s/rwFJrUyOcV?gz=1`（168 929 B gz，md5 `e41c795ab361c79af988d9a89f3c605d`）
- v352 秒开入口：`https://aka.doubaocdn.com/s/aWew8hcIay`

## 32. v353：手机换帧提速——先弄清「卡在哪一拍」，再拆（2026-12-16）

这一轮不再靠猜。做法是把 `gotoFrame` 逐段插桩，在 4× 降频、366×800、安卓 UA 下量每一次跨断代跳转，拿到一张干净的账。

### 量出来的账（插桩前）
| 段 | 4× 降频耗时 |
| --- | --- |
| 政区面（`path` 换 `d`） | 15 ms |
| 国名层 `renderLabels` | 34 ms |
| 地名层 `renderSites` | 25 ms |
| 大区名 `renderRegionNames` | 12 ms |
| 字号下限 `applyLabelScale` | 10 ms |
| 河名 / 比例尺 / 图例 | 8 ms |
| 合计（`gotoFrame` 内） | **106 ms** |

再往上加一层：`PerformanceObserver('longtask')` 量「点下之后 300 ms 内的主线程阻塞」，旧版 **143 ms（p50 133）**。逐层消融（分别隐藏国名/面/地名/大区/河名/地形图/全部动画）几乎不改变这个数字——说明不是「某一层特别贵」，是十几处小开销叠起来的一整拍。

### 改了什么
1. **分层延迟绘制**。面和国名决定「这张图换没换」，先画；地名/大区/河名/比例尺合计约 40 ms，等这次绘制落地（`requestAnimationFrame` → `setTimeout`）后再补。带序号守卫，连续拖时间轴时前一批自动作废，不会补一张过期的图。用户感受从「点下去停一百毫秒」变成「图立刻换、名字随后落」。
2. **空闲期预烘焙**。`pathOf` 是逐顶点拼字符串，国名锚点 `labelAnchor` 要做整圈 `pointInGeom`——两样都只跟「帧|政区」有关。现在 `prefetchSnap` 取回下一帧快照后，在 `requestIdleCallback` 里分片（每片 ≤8 ms）把 `d` 和锚点先算好写进缓存，真正换帧时直接命中。
3. **地名层不再走 `innerHTML`**。原来十几个站点节点各写一次 `innerHTML`，浏览器要走一遍 HTML 解析器再进 SVG 命名空间。改成 `createElementNS` + `DocumentFragment` 一次性 `replaceChildren`，这一层 **25 ms → 8 ms**。
4. **大区名静态缓存**。包围盒、面积排序只跟静态 `REGIONS` 有关，却每帧重算一遍全量顶点；缓存后只在数据换源时失效。
5. 顺手清掉两处重复：`renderLabels` 末尾和 `renderPolities` 里各跑一次 `applyLabelScale`/`dedupeSiteLabels`，每帧白做一轮全量遍历。
6. 修一处缓存写脏：`renderLabels` 把锚点收进视口时直接改了数组——那是 `ANCH_CACHE` 里的同一个引用，等于把裁切值写回缓存。改成先拷一份再裁。

### 结果（同条件：4× 降频、366×800、安卓 UA、20 次换帧）
- 首段主线程阻塞：**143 → 83 ms（avg）**，p50 **133 → 79 ms**，p90 176 → 132 ms。
- 线上正式站（SW 命中、4× 降频）：换帧阻塞 avg **19 ms**，多次为 0。
- 换帧后 DOM 与旧版逐像素一致（frame 8 截图 diff = 0.000%），节点数（面 13 / 国名 12 / 地名 19 / 大区 5）完全相同。
- 桌面 1280：466 → 440 ms。桌面那一拍仍然是右栏长文排版与整幅栅格，纯 CSS 手段此前已证实无效，这轮没有硬碰。

### 线上实测（v353）
- 正式站 `__BUILD = "v353"`、秒开入口 v353，`__musVer 3` 保持；手机/秒开 `pageerror` 均为空。
- 手机全流程扫雷（40 次快拖 → 12 次滚轮缩放 → 图层全开全关 → 三语切换 → 自动播放 3.5 s）零错误，末态各层节点齐整。
- 繁體与桌面抽查正常。

- v353 app.js 新短链：`https://aka.doubaocdn.com/s/Nezg8Ah4Yk?gz=1`（169 277 B gz，md5 `2531d9e4b01e5ed6bcd1dd24b13a32e0`）
- v353 秒开入口：`https://aka.doubaocdn.com/s/l6nBzLW6qJ`

## 33. v354—v357：删掉「同期寰宇」，只留「同期唐土」

### 为什么删
右栏尾部原来有一段「同期寰宇」，每代 42—235 条，全图 1204 条，是右栏下面最大的一块噪音；唐土只有一条卡，被埋在它上面。这一节整节删掉，唐土独立成段。

### 改了什么
1. `#world-section` → `#china-section`，标题 `#t-world` → `#t-china`，三语改成「同期唐土 / China, same centuries / चीन · समान शताब्दियाँ」。
2. `renderWorld(st)` → `renderChina(st)`：只渲染那张唐土卡（`li.wd-china`），卡头 `<b>` 改王朝名 + `↗`，`<i>` 改年跨度（原来 b 是「同期唐土」四字、i 是「王朝 · 年跨度」），末尾「十四代全表」按钮不变，点击仍跳 `jiangshan-map-epp.pages.dev/?year=<年>`。
3. `WORLD` 变量、`gg("world")`、`world.json`（1204 条）、`_tools/mk_world.py`、`build_publish.py` 的 `DEFER/MAP` 里的 `world` 全部移除；`T.hi`、`SECT_HI`、`SECT_EN` 里的对应条目清掉；`doc.json` 与 app.js 内兜底文档里那句「同期寰宇」改成只讲唐土。
4. CSS 只留 `.world-list` / `.wd-where` / `li.wd-china`，删掉仅世界条目用的 flex 规则。

### 顺手挖出两个真 bug
- **面板重画按帧号找不到帧**。数据到齐后的补画写的是 `st.frames.find(f => f.id === curFrame)`，而 `curFrame` 存的是帧 id，多数情况下能对上；但对不上时整段面板就不重画，唐土与引文一直空着，要用户自己拨一帧才出来。改成再兜一层 `curFrameObj()`，并且对引文与唐土单独补画一次，不再依赖帧对象。
- **线上 `requestIdleCallback` 被饿死**。面板那 1.4 MB 走的是「空闲时再取」，首屏 rAF 一刻不停，线上实测空闲回调一次都没轮到：`data/*.json` 明明 19 个全部 200，`panelData().then` 却从没执行，右栏引文与唐土永远是空的（本地 http 起站反而正常，所以之前没发现）。加了一条硬保底：桌面 5 s、手机 7 s 无条件取一次。

### 结果
- 印地语模式按钮原来渲染成「अल्ल फ़ोउर्तीन अगेस」（英文 `all fourteen ages` 被全局天城文转写器音译），原因是 `en = !Z()` 在 hi 模式下也为真；改判 `hi` 优先，现为「चौदह युग सारे」。
- 线上正式站与秒开入口、桌面与 366 手机：首屏 `#china-section` 即 `display:block`、5 条唐土卡、引文 7 条、正文里已无「同期寰宇 / In the wider world / समकालीन विश्व」。
- v357 app.js：`https://aka.doubaocdn.com/s/sV9jomZzcd?gz=1`（169 382 B gz，md5 `4fe70cc2f88fa2d2e19e044732814bc6`，未压缩 499 444 B）
- v357 秒开入口：`https://aka.doubaocdn.com/s/cUdbiBYLD9`（209 717 B）

## 34. v358：右栏不再罗列「人物 · 略传」

### 改了什么
1. `index.html` 删掉 `#figure-section`（标题＋`#p-figures` 列表）。右栏从此只有：帧记、总述、制度与宗教、重大事件、本断代全部事件、文献 · 引文、同期唐土、史料。
2. `renderPanel` 不再调 `renderFigures`；函数本体保留（缺 `#p-figures` 时首行即返回），手机端 `syncChronLabel` 里那句触发也随之空转，但不再预拉 `people-*.json` 分片——手机首屏因此少掉一轮人物分片请求（实测 366×800 下由 3 片降到 0 片）。
3. 补一个入口：右上 `⋯` 新增「人物志 · 本代人物」，`openLore("personlist")` 取当前断代的人物（一代动辄上万条，列表只列前 90 位，`共 N 人，先列 90 位` 写在 meta 里），点任一人开小传。搜索人名仍然直达。
4. 文档口径（`doc.json` 与 app.js 内兜底的三语说明）里「右栏人物 · 略传每人可点开」一句改成「人物小传不在右栏罗列：右上 ⋯ 的人物志按断代列出，或直接搜索人名」。

### 线上实测（v358）
- 正式站桌面 1280 / 手机 366：`#figure-section` 为 `null`，正文搜不到「人物 · 略传」；同期唐土 5 条、引文 7 条照常。
- `⋯` → 人物志：90 条人物、meta「१६२९१ व्यक्ति, पहले ९०」，点首条正常打开小传（`जीवनव्रत · किसान` 卡）。
- 秒开入口 v358：手机首屏约 16 s 补齐唐土与引文（HTML 走 CDN、`data/*.json` 仍回源 GitHub Pages，属已知链路）。
- v358 app.js：`https://aka.doubaocdn.com/s/AW7u9jxH8i?gz=1`（170 066 B gz，md5 `a03480e18257318ffefec239667d21d3`，未压缩 499 672 B）
- v358 秒开入口：`https://aka.doubaocdn.com/s/QOUMOB7lKU`（210 355 B）

## 35. v359（2026-12-16）撤掉 ⋯ 的「人物志」入口，关隘志去重

**用户口径**：右栏人物段删了之后我把入口挪进 `⋯`（人物志 · 本代人物，一代上万条先列 90），用户回「那个…里面东西太多了 不需要」。所以不再给任何"按断代罗列人物"的入口。

**改动**
- `index.html`：删 `data-open-lore="personlist"` 那一条；顺带发现 `passlist`（关隘志）在 `⋯` 里出现了两次（一条写"士关隘·门"，一条写"The passes · doors in and out"），删掉重复的一条。菜单 `data-open-lore` 由 11 条降到 9 条：关隘 / 诗 / 港 / 路 / 叛乱 / 战 / 寺塔 / 城堡 / 唐土。
- `js/app.js`：删 `openLore` 里的 `personlist` 分支与 `.lore-body [data-lore-person]` 的点击绑定；`node --check` 通过。
- 文档口径：`data/doc.json` 与 app.js 内联兜底（zh/en）里的「人物小传」一句改成"搜索人名（或从圣迹、事件里点到某人）即可打开"，不再提 ⋯ 的列表入口。

**构建坑（第二次中招）**：VM 重置会丢 `/tmp/node_modules`，`build_publish.py` 静默退回未压缩 —— 本次首建 index 0.21 MB / fast 217.7 KB / app.js 601 KB（正常 0.19 MB / 196.2 KB / 499.6 KB）。修复：
```
/opt/nodejs/22/bin/npm install --silent terser csso acorn
```
csso 5.x 没有 CLI，要重建 `/tmp/node_modules/.bin/csso` 包装（node 脚本 require `csso`，处理 `--output`，无参时读 stdin），否则构建报缺 csso 并再次回落。

**发布**：BUILDNO=v359、`sw.js` `bharat-v359-1` / `bharat-v359-mir`、`version.json` `bharat359`；app.js `https://aka.doubaocdn.com/s/ykc3YR3oNB?gz=1`（gz 169 440 B，gunzip md5 `57282ae138348cc4bfed57eb9f046b13`，未压 499 623 B）；秒开入口 `https://aka.doubaocdn.com/s/HFKgvg0cXb`（208 643 B，v359，不含 personlist）；Pages 第 3 次轮询命中 v359；提交 `3232bac`。

**实测**：线上桌面 1280 与安卓 366（RMX5062 UA）都是 9 条 lore、`#figure-section` 不存在、正文无"人物 · 略传"；关隘志 31 条、寺塔 163 条、唐土正常，无 pageerror。

## 36. v360（2026-12-16）手机地形改「烘好 alpha 的 WebP」，深缩放撤掉合成层

**用户口径**：安卓 Edge 一打开就卡死手机，问「为什么江山时序就不会卡死」。

**实测对比（Playwright，366×800 / dsf 2.625 / RMX5062 UA / CPU 4× 或 6× 降速）**
| 指标 | v359 | v360 | 说明 |
| --- | --- | --- | --- |
| 冷启长任务数 / 合计 / 最长（6×） | 17 / 3681 ms / 496 ms | 13 / 1858 ms / 308 ms | 少一半 |
| 10 步滚轮缩放总耗时（4×） | 2.68 s | 2.16 s | 剪裁摘掉后 |
| 深缩放（k≈6）平移帧时 | 合成层位图按 k² 膨胀 | 中位 16.7 ms | 撤层后恒定 |

**参考站为什么放大不炸**：江山时序的相机是 `svg.setAttribute("viewBox", …)`（`_commitStageTransform` 里就一行 setAttribute），每帧让浏览器按**屏幕分辨率**重画可视区，位图内存与缩放倍数无关；我们一直是给整幅 `#atlas` 挂 `will-change: transform` 再 CSS `scale(k)`，位图按 k² 涨——366 px 的屏上看着没差，显存里 k=4 就是 16 倍，安卓/Edge 吃到 OOM 的表现就是整机卡死。它另有 `_weakDevice()`（deviceMemory/hardwareConcurrency/connection）与手机地形 190 px/度上限。

**改动**
1. 手机地形改 `assets/relief-m.webp`（1100×917，53 KB，陆地 alpha 已烘进图里），**不再挂 2909 点的 `clip-path`**，`#land-clip` 的 d 也不再生成（DOM 少 36 KB 路径）。桌面仍走 `relief.jpg` + clip，`?full=1` 不受影响。生成脚本逻辑：merc 投影把 `data/land.json` 的 38 个多边形按 lon 45–112.5 / lat −5.57–45.06 栅格成 alpha，叠到 relief 上导出 WebP(q84)。
2. `applyTransform` 新增深缩放分支：`transform.k > 2.2` 时上 `is-deep-zoom`，CSS `html.is-steady #atlas.is-deep-zoom { will-change: auto }`，并改用 2D `translate`（不复用合成层纹理）。
3. 手势收尾的 idle 从 90 ms 放到 220 ms：连滚/连捏之间不再每步跑一遍全量标签量框+避让（原实测 10 步触发 553 次布局）。

**构建坑（根治）**：VM 上 `/tmp` 会被清，terser/csso 一没，`build_publish.py` 就静默退回未压缩（index 0.21 MB、app.js 601 KB）。已把工具装到项目内 `_tools/node_modules`，构建脚本改为 `/tmp/node_modules` 不存在时回落到 `_tools/node_modules`；csso 仍要自建 `.bin/csso` 包装（5.x 无 CLI）。**以后不要再依赖 /tmp。**

**发布**：BUILDNO=v360、`sw.js` `bharat-v360-1`/`bharat-v360-mir`、`version.json` `bharat360`；app.js `https://aka.doubaocdn.com/s/xmCAFyzFEz?gz=1`（gz 169 506 B，gunzip md5 `eca145c5543bc566bd7ce50626ba13c1`）；地形 `https://aka.doubaocdn.com/s/LTlyL2sWvh`（53 280 B，md5 `32f8ffb71d4c92259b35e760eea248a1`）；秒开 `https://aka.doubaocdn.com/s/uwEUGYNDon`（208 761 B）；Pages 第 2 次轮询命中 v360；提交 `04c744b`。

**线上实测**：安卓 366 冷启 13 次长任务、合计 1 858 ms、最长 308 ms；`#relief-img` href 指向 CDN webp、无 clip-path、`#land-clip` d 为空；放大到 k≈6 上 `is-deep-zoom`、transform 转 2D；桌面 1440 仍 relief.jpg + clip + LITE 0，未受影响。

## 37. v361—v362（2026-12-16）政权名「好多都没有字」：把三处静默丢弃改成三级重试

用户反馈：v360 上线后「好多都没有字，国家什么的势力都没有字」。逐帧点算后确认数据没丢、字体没坏，名字是被 `renderLabels` 的三处收紧逻辑**静默跳过**的：

1. `minShare`（政权占可视面积比）窄屏整幅取景时 0.006，直接把一堆中小政权整条 `return`，图上一大片色块没名；
2. 盒测撞车时 `if (hit) return`，只缩不挪、缩不了就丢，密集区（南印、拉贾斯坦）成片空白；
3. `renderRegionNames` 缩略态只放 6 个大区名，窄屏大片同色区域读不出是哪一块。

改动（`js/app.js`）：

- `minShare` 分档放宽：`dens3 0.0016 / dens2 窄 0.0018（桌面 0.0035）/ dens1 窄 0.0026（桌面 0.006）`；
- 撞车改三级重试：先缩到 0.8 倍字号（下限 10.5 px）→ 仍撞就上下挪 1.15 行高再试 → 都不行才放弃；`box.__fs` 记实际字号，`font-size` 与白边 `strokeWidth` 都用它，避免「字号缩了白边没缩」的糊字；
- 落位顺序理顺：`box` 原在 viewBox 裁切**之前**建并 push、节点却用裁切后的 `anchor`，判定与落点差半个字宽；现已改为「算 w/h → 裁进可视框 → 建 box → 撞车重试 → push」，`w`/`h` 由 `const` 改 `let`；
- 大区名缩略态窄屏 6 → 10 条；`LBL_FLOOR_N` 下调到 `labels 11.2 / phys 10.4 / river 10.2 / site 11.0 / marker 11.4`。

实测（366×800 / dsf 2.625，安卓 UA）：

| 帧 | 政权数 | v360 有名 | v362 有名 |
| --- | --- | --- | --- |
| 600 年 | 11 | 11 | 11 |
| 1000 年 | 17 | 16 | **17** |
| 1600 年 | 14 | 10 | 11（桌面 1440 为 13） |
| 1700 年 | 10 | 9 | 9 |

线上：`v362`（`BUILDNO="v362"`、`CACHE="bharat-v362-1"`、`version.json` `bharat362`）；app.js 短链 `https://aka.doubaocdn.com/s/nHJmTizwfe?gz=1`（gz 169 611 B，未压 500 011 B，md5 `f135f728f16da52e2260b2c39c8d821f`）；秒开入口 `https://aka.doubaocdn.com/s/zVUaMENOxn`。

## 38. v363（2026-12-16）竖屏取景西界放到 61°E：巴基斯坦整块不再被切

用户反馈：「竖屏的时候，巴基斯坦那个地块有点消失了。」竖屏取景主带原来是 `P_L=64.8°E`，比巴基斯坦西界（伊朗边境、瓜达尔海岸约 61.6°E）还东 3 度，奎达以西的俾路支整块落在屏外，再加上开局那次 1.2 倍「推近」（锚点在左边线），切得更狠。

改动：

- 主带 `P_L` 64.8 → **60.6°E**、`P_R` 96.4 → 96.6°E，`W` 直接取 `proj.x(P_R) - proj.x(P_L)`（原来还乘 `1.02/1.06`，等于又缩 4%，西界顾两头不到）；
- 取景中心由写死的 80.6°E 改成主带中点 `(P_L+P_R)/2`，否则宽度一放，西侧必被挤出去；
- 开局那次推近倍数 1.20 → **1.0**：只做「落位 + applyTransform」，不再额外放大。这一步不能整段删——`#atlas` 的布局盒被 `RASTER=1.45` 缩到 69%，必须靠 `scale(k*RASTER)` 补回来，删了会停在 69% 大小、贴左上角（本轮踩过）；
- 纵向：主带放宽后图幅比内容高，`y0` 改成按内容居中（`ccy - H*0.5 + H*0.005`），去掉原来那条 `-proj.H*0.1` 的海面地板钳。

代价与结论：366×800 竖屏上一屏要装下 60.6—96.6°E（36 度），图幅必然比 v362 小约 15%，上下各让出一条海面；换来西侧俾路支、信德与东侧阿萨姆、孟加拉全在屏内，1947 帧巴基斯坦整块（含奎达、瓜达尔）完整可见。

线上：`v363`（`BUILDNO="v363"`、`CACHE="bharat-v363-1"`、`version.json` `bharat363`）；app.js 短链 `https://aka.doubaocdn.com/s/SeDZVKlUzp?gz=1`（gz 169 604 B、未压 500 011 B、md5 `a236d17c07907a484e4b94e789992d70`）；秒开入口 `https://aka.doubaocdn.com/s/rVNjctG8V7`。

## 39. v364（2026-12-16）真机「好多都没有字」的真凶：估宽 ＋ declash 二次筛

用户在真机（安卓 Edge，中文档，1050 帧：朱罗 1000—1200、史志·事件 112）截图上只剩 5 个政权名（克什米尔、信度、昌德拉、迦摩缕波、朱罗）。同一个帧在模拟器里 14 个政权 14 个名，说明不是数据、不是字体、不是 `minShare` 单向问题，而是**两处「按字数估宽」**在真机字体下估错：

1. `renderLabels` 里 `w = 名称字数 × 系数(hi 0.60 / en 0.56 / zh 1.02) × fs`——真机中文字体比 1.02 em 宽得多，估宽后盒测假撞车，直接 `return`；
2. `declashLabelsNow()` 在放置之后又叠了一道筛：`w = 字数 × EM_W[LANG] × 字号`，同样估宽，容差 `tol = 6 / ROOT_A`。这一道是「二次筛」，前面的重试全被它推翻，真机上 14 个只活 5 个。

改动：

- `renderLabels`：先建节点、设 `font-size`，再用 **`getComputedTextLength()` 实测字宽**（取不到才退回估算），盒测用实测值；原字号 → 0.8 倍（下限 10.5 px）→ 每档再试上下挪 1.15 行，三层都放不下才丢；
- `declashLabelsNow`：丢弃一切估算，直接 `getBoundingClientRect()` 拿节点**屏幕像素盒**，容差 6 px 判重叠。中文、天城文、回退字体怎么变都以实际渲染为准；
- 顺带把重复的 clamp 段合并进 `clampA`。

代价实测：4 倍 CPU 降速下手动连换 3 帧，`longtask` 一条都没有（>50 ms 才算），说明逐节点量盒子在换帧路径上不构成开销。

结果（427×933 / dpr 2.5，中文档）：600 帧 11/11、1000 帧 17/17、1050 帧 **14/14**、1600 帧 13/14、1947 帧 8/8；捏合放大两级后仍 14/14。

线上：`v364`（`BUILDNO="v364"`、`CACHE="bharat-v364-1"`、`version.json` `bharat364`）；app.js 短链 `https://aka.doubaocdn.com/s/CCqrRymwVU?gz=1`（gz 169 512 B、未压 499 913 B、md5 `b0d9f873919c979e7147622feff5e312`）；秒开入口 `https://aka.doubaocdn.com/s/f1va6aGSl0`。

## 40. v365（2026-12-21）定时任务：CDN 首包周刷

例行刷新，不改代码。这次多带了一条：`assets/relief-m.webp`（v360 起手机地形改用它）也走 aka 短链，同样 7 天过期，以前只刷 jpg 两张会让安卓首屏地形图先白后补——一并不再漏。

五条新短链（均回取校验 md5 一致）：

| 文件 | 短链 | 大小 | md5 |
| --- | --- | --- | --- |
| js/app.js（gz） | `https://aka.doubaocdn.com/s/dgSgmvOChU?gz=1` | 169 512 B（未压 499 849） | `b0d9f873919c979e7147622feff5e312` |
| data/boot.json（gz） | `https://aka.doubaocdn.com/s/LW20qghPLX?gz=1` | 188 551 B（未压 549 466） | `405b4a5031f59dc22491dd609f727115` |
| assets/relief-m.jpg | `https://aka.doubaocdn.com/s/eKV8MWPT5n` | 87 165 B | `c8e9c6905ca83925980e0430c288e080` |
| assets/relief.jpg | `https://aka.doubaocdn.com/s/uZj4alVLyI` | 591 921 B | `b778b309b005478c14784563b3f9bc77` |
| assets/relief-m.webp | `https://aka.doubaocdn.com/s/Hllq2HJN37` | 53 280 B | `32f8ffb71d4c92259b35e760eea248a1` |

秒开入口（v365 fast.html）：`https://aka.doubaocdn.com/s/nDT1VgXiCT`。

验收（393×851 / dpr 2.75 安卓 UA）：

- `window.__BUILD` = `v365`，控制台零报错；
- aka 命中 4–5 条（boot.json、app.js、relief-m.jpg、relief-m.webp），无回退 github.io 的情形（github.io 那 3 条是 HTML 本体与 manifest/sw）；
- 河名屏幕实际高度 13–15 px（`getComputedStyle` 的 9.2 px 是基字号，真正落屏要乘标签缩放 × 视口系数，别拿基字号判 10 px 线）；
- 到地图可见：秒开入口 1.48 s；正式站热启 1.65–3.79 s。**注意首次冷启会撞 aka 302 延迟（5–10 s）+ GitHub Pages 冷响应（约 6 s）**，本轮第一次量到 17.4 s，第二次起就回到 1–4 s，属冷启一次性成本，不是回归。

## 41. v366（2026-12-28）定时任务：CDN 首包周刷（无代码改动）

只换签名短链，源码一个字没动（app.js/boot.json 的 md5 与 v365 完全一致，说明这周没夹带改动）。仍是五条（含手机用的 `relief-m.webp`）：

| 文件 | 短链 | md5 |
| --- | --- | --- |
| js/app.js（gz） | `https://aka.doubaocdn.com/s/F6z9xQ3e0d?gz=1` | `b0d9f873919c979e7147622feff5e312` |
| data/boot.json（gz） | `https://aka.doubaocdn.com/s/vGsRTjYemZ?gz=1` | `405b4a5031f59dc22491dd609f727115` |
| assets/relief-m.jpg | `https://aka.doubaocdn.com/s/DZIgEMjhNe` | `c8e9c6905ca83925980e0430c288e080` |
| assets/relief.jpg | `https://aka.doubaocdn.com/s/quGohDJ0e9` | `b778b309b005478c14784563b3f9bc77` |
| assets/relief-m.webp | `https://aka.doubaocdn.com/s/5IeTKnDWvc` | `32f8ffb71d4c92259b35e760eea248a1` |

五条全部 `curl -sL` 回取、gunzip 后比 md5 一致。秒开入口这次也重传了：`https://aka.doubaocdn.com/s/6OrBOAZqPw`。

验收（393×851 / dpr 2.75 安卓 UA，`?year=1000&lang=zh` 与 `?year=1050&lang=hi`）：

- `window.__BUILD` = `v366`，控制台零 JS 报错；
- aka 命中 3–4 条（boot.json、app.js、relief-m.jpg；webp 只在 jpg 取不到时才请求，属正常），无 github.io 兜底资源；
- 首屏到地图可见：热启 1.17 / 1.43 / 2.55 / 3.82 s，首次冷启 6.9 s；中文帧 17 个政权、印地语帧 14 个政权全部落位；
- 河名落屏 12–15 px、政权名 19–20 px，均高于 10 px 下限。

两个新坑，记下来免得下次重复排查：

1. **发布后一分钟内 Pages 会返 503**，正文是纯文本 `upstream connect error...`，被站内 `res.json()` 拿去解析就抛 `Unexpected token 'u'`，看起来像站挂了。实测等 20 s 再开就正常，轮询到新 `__BUILD` 之后不要立刻判失败。
2. **河名「4 px」是假象**：`#gl-rivers` 整组在 `.frame-in` 缩放动画未结束时量 `getBoundingClientRect()` 只有 3–5 px，1.0 s 时量 vs 1.2 s 后量差 3 倍。验收统一等 1.2 s 以上再量（或等 `class` 里 `frame-in` 消失）。
3. **本轮秒开入口退化了，别照抄这个做法**：HTML 托管在 aka（实际落到 `p3-flow-sign.byteimg.com`），它对自家域发起的子请求不放行——两张图预载 403，app.js/boot.json 的 302 不落地，页面到 **47.0 s** 才出图；同样这几条短链从 github.io 域请求只要 1.2–3.8 s。所以「秒开入口」不适合放 aka，正式站不受影响。另外顺手测了 Pages 上的 `/fast.html`：能 200，但不渲染（`window.__BUILD` 为空），说明它依赖被 aka 直出的那套加载顺序，下轮要么把 fast 做成完全内联自足、要么干脆撤掉这个入口。

## 42. v366 秒开入口数据链修复（并纠正 §41 第 3 条的结论）

**纠正**：§41 第 3 条说「aka 域不放行子请求，所以秒开入口不该放 aka」——错了。真因是 **29 条 aka 短链全部到期**（`fast-bundle.json` 的 `FvzDP0mArr` 已 403、`fast-bios.json` 的 `oor0ibm4jB` 未验证、`fast-frames.json` 28 条同样过期）。链一死，shim 就回落到 `https://jk150531.github.io/bharat-map/` 取 `data/*.json`，而 aka 页面对 github.io 的 fetch 被 CORS 挡掉（`genealogy.json` / `gazetteer.json` / `polity-notes.json` / `forts.json` 全 ERR_FAILED），于是每帧都先失败再重试，叠出 47 s。**链活着时 aka 托管完全正常**，不需要改架构。

**这轮做了什么**
1. 重打核心包 `tar czf /tmp/core_v366.tar.gz`（`publish/` 下 25 个 json，成员名带 `data/` 前缀，382 859 B）——成员名前缀必须保留，shim 用 `data/xxx.json` 当键。
2. `FileBatchUpload` 一次传 29 个文件（1 包 + `publish/data/snap/*.json` 28 个）；回填时按返回里的 `path` 字段对位，不能按顺序猜。
3. 新脚本 `refresh_fast.py`：吃 `path<TAB>url` 的 `/tmp/fast_urls.txt`，自动把核心包写进 `fast-bundle.json`、28 帧写进 `fast-frames.json`，并校验快照键与目录一一对应（缺一个就报错退出）。以后再刷不用手抄 id。
4. `python3 build_publish.py && python3 make_fast.py && cp sw.js version.json manifest.webmanifest publish/` → 重传 `publish/fast.html`（原始 text/html）得新秒开入口。

**新链（v366 二次修复）**
- 核心包 → `https://aka.doubaocdn.com/s/tWzBKVVx3n`（382 859 B，md5 `bf1cab6b4cb252498ff9f963ccac84cb`）
- 28 帧全部重签，例：`f_delhi_1300` → `qdzBRIOGIV`、`f_vedic_900` → `T5q6lOgOZC`（回取 md5 与本地一致）
- 秒开入口 → `https://aka.doubaocdn.com/s/JwyLV2Fk6Z`（208 761 B）

**实测**（393×851 / dpr 2.75 / 安卓 UA，Playwright）：`__BUILD`=v366，首个政权落位 **1.4 s**（修复前 47.0 s），4xx 响应 0 条，控制台报错 0 条，`#gl-polities .polity` 4 个、地形与河名正常落屏。

**周刷清单从此是 35 条**，不是 5 条：`cdn.json` 5 条（app.js、boot.json 带 `?gz=1`，relief-m.jpg / relief.jpg / relief-m.webp 不带）+ `fast-bundle.json` 1 条 + `fast-frames.json` 28 条 + 秒开入口 `fast.html` 1 条。只刷前 5 条，秒开入口会在第 7 天起静默坏死（页面不报错，只是慢到 40 s 以上），而且死的是数据链不是 HTML，光看首屏「能打开」发现不了。

## 43. v367：人物包重新打包 + 横屏取景修复

**人物包（第 30 条链）本来是死的**
`fast-bios.json` 指向的 `oor0ibm4jB` 已 403，周刷清单里从来没它——秒开入口的数据链实际是 29 条里挂 1 条。重建方式写死在 `_tools/pack_bio.py`：把 `publish/data/bio-*.json`（256 个，按编号排序）打成**不压缩的 tar** 到 `/tmp/bio.tar`，同时把每个成员「内容起点 = 头偏移 + 512」和长度写进 `bios-index.json`；浏览器端用 `Range: bytes=起-止` 只取需要的那一个分片。本轮重打得 **114 257 920 B**，上传 → `https://aka.doubaocdn.com/s/rgSot4W2Fo`。

- aka 对 tar 不加 `Content-Encoding`（返回 `content-type: application/x-tar`、`content-range: bytes 469504-941621/114257920`），Range 走的是原始字节，命中 206。
- 浏览器侧实测同偏移取 `data/bio-1.json`：`bytes=469504-941621` → 206、`arrayBuffer` 472118 B、`JSON.parse` 通过、尾字节与本地一致。**注意**：同一请求偶发只回一部分字节（本轮第一次量到 296742 B），重跑就正常，别把单次短读当 offset 算错。
- 索引与 tar 必须同一次生成，改一个另一个就作废；`bios-index.json` 与 `fast.html` 里嵌的 `IX` 是同一份数据。

**横屏取景（`aspect > 2.2` 分支）**
旧逻辑按「整幅内容高度」取景：800×360 下 viewBox 4467×1301，印度本体只占屏宽 39%（277 px / 800），政权名小一号。新逻辑按「主带 60.6–96.6°E × 1.85」定图幅宽：

```js
W = (proj.x(P_R) - proj.x(P_L)) * 1.85;
H = W / aspect;
if (H > ch * 1.06) { H = ch * 1.06; W = H * aspect; }
```

- 不能用 `CONTENT_BOX` 定这个宽度：它把青藏、波斯方向的远陆一起算进去，越算越宽，量出来仍然是「整幅缩很小」。
- 实测 800×360：viewBox 2281×664，印度 543 px = 屏宽 68%，17 个政权名全部落位；640×320 同比例；393×851 竖屏与 1440×900 桌面两挡 viewBox 与改动前逐位一致（1233×2215 / 1871×1301），零回归。
- 代价：纵向上裁掉约 45% 内容高度（锡兰、南端要拖一下），换取字号可读。

**v367 交付值**
- `BUILDNO="v367"`、`CACHE=bharat-v367-1`、`MIRC=bharat-v367-mir`、`version.json={"build":"bharat367","date":"2026-12-30"}`。
- `js/app.js` → `https://aka.doubaocdn.com/s/wtc5qgESiV?gz=1`（gz 169 526 B / 未压 499 898 B，md5 `4d1407d5de687a30ef6c05d5d031e380`，回取一致）。boot.json 与三张底图沿用 v366 当天的链（未到期）。
- 秒开入口 → `https://aka.doubaocdn.com/s/9TXswZdgLs`。
- 线上实测（393×851 安卓 UA）：`__BUILD`=v367、首个政权 1.60 s、aka 命中 8 条、0 个 4xx、0 报错；秒开入口同参数 1.11 s、aka 24 条；800×360 线上 1.68 s、viewBox 2281×664。

## 44. v368：周刷 + 1600 帧窄屏名字补齐（2026-12-30 21:3x）

**标签补位（本轮代码改动，只有这一处）**
1600 帧「阿克巴之治」在 366/427/393/1440 宽下都缺「锡金」。量下来不是撞车，而是**阈值先行跳过**：该政权 `area=1`、`share=0.0020`，
低于 `renderLabels` 的 `minShare`（窄屏 0.0026 / 桌面 0.006），主循环根本没到「试放」那一步；`潘地亚`（share 0.0082）能过阈值，
但在 366 宽被 6 种组合全撞、`hideUnused` 后 rect 归零。两处一起改：

1. `renderLabels` 主循环由「三级重试」改成**四级**：字号 `fs0 → max(10.5, 0.8fs0) → max(9.6, 0.63fs0)`，
   每档偏移 `0 / ±1.15 / ±2.3 / ±3.45 行`（原来只到 0.8 倍 + 挪一行）。
2. 主循环之后加**补位 pass**：占比在 `minShare*0.3 ~ minShare` 之间的漏掉项（锡金就落在这一带），
   用最小档字号（`max(9.6, …*0.78)`）再试一次，放得下就补，放不下照旧放弃，不挤占大政权名字。
3. 顺手把 `clampAtlas`（viewBox 夹取）从 `forEach` 内提成模块级函数——补位 pass 也要用，留在闭包里会 `clampA is not defined`。

**实测（本地 publish + 中文）**
- 366×800 / 427×933 / 393×851 / 1440×900 / 800×360：1600 帧都是 **14/14 个政权名**（锡金 26.5/22.7/24.7/11.8/22.4 px），0 报错。
- 回归：366 宽 1000 帧仍 17 条；393 宽印地语 1050 帧 14 条；1440 桌面 14 条。
- 800×360 横屏缺哲罗/潘地亚是 v367 就有的既有取舍（南端被 §43 的 1.85 主带裁掉），v367 同参数同样 12 条，非本轮回归。

**周刷交付值（v368）**
- `BUILDNO="v368"`、`CACHE=bharat-v368-1`、`MIRC=bharat-v368-mir`、`version.json={"build":"bharat368","date":"2026-12-30"}`。
- `js/app.js` → `https://aka.doubaocdn.com/s/nbo0o84ndL?gz=1`（gz 169 775 B，md5 `0771f60ce3f2c7c7e7e789506992a40c`；未压 501 227 B，md5 `74d0c0b4c8994295f3fdd7d1c84598e4`）。
- `data/boot.json` → `https://aka.doubaocdn.com/s/Jpgv4hVT8U?gz=1`（188 551 B，md5 `a40589f92a7b9e4a9bfab43e9ce883c9`）。
- 底图：`relief-m.jpg` → `54xWk8Ed9j`（md5 `c8e9c690…`）、`relief.jpg` → `nVbl5HbURq`（md5 `b778b309…`）、`relief-m.webp` 仍用 `5IeTKnDWvc`。
- 核心包 25 个 json → `6JKnrPGI0X`（379 986 B，md5 `f50c66268fdcc20ee39bb894f029288d`）；28 个断代快照全部重签，写入 `fast-frames.json`（如 `f_mughal_1600`→`U0BVoCcTIV`、`f_vedic_900`→`V40nNm8XzV`）；人物包 114 257 920 B → `1QqvrXU68L`（md5 `f4a0e344…`）。
- 秒开入口 → `https://aka.doubaocdn.com/s/QWIWzcSY02`（208 761 B，回取与 `publish/fast.html` 逐字节一致，内嵌 39 条 aka 链）。
- Pages 推送 `b13c6e6`；线上轮询第 3 次命中 `v368"`（前两次 v367，Pages 缓存 30–60 s）。
- **线上实测（393×851 安卓 UA）**：正式站 `__BUILD`=v368、首屏到地图可见 **4.31 s**、河名 7 条最小 13 px、aka 命中 4 条、0 个 4xx、0 报错；
  秒开入口同参数 **3.24 s**、aka 11 条，同样 0 报错。未回退 github.io。
- 注：Pages 部署后首批请求仍会撞一次 503（`upstream connect error`），等 20 s 重开即正常，本轮实测撞到一次。

## 45. v369：横屏被裁掉的政权名，沿边线错开落位（2026-12-30 22:2x）

**问题**：§43 的横屏主带×1.85 取景在 800×360、640×320、844×390 上纵向裁掉约 45%，
南端哲罗/潘地亚的锚点落在 viewBox 之外，名字整条不出现（v367/v368 一直是 12/14）。

**根因不是没地方，是都在挤同一条线**：`clampA` 把画布外的锚点全夹到同一条底边，
再按 ±1.15/2.3/3.45 行上下挪——上下挪对贴边的标签毫无意义（夹完 y 还是同一条边），
于是三个南端名字互相判撞车，先到先得，后面的直接丢弃。

**改法**（只在锚点本身出画布时走这条分支，其余行为一字未动）：
- 判定：`offBoard = anchor[1] < vb.y || anchor[1] > vb.y + vb.height`；
- 候选集换成「横向错开 × 往上叠行」：`j ∈ [0, ±0.62, ±1.24, ±1.86, ±2.48] × 字宽`，
  行 `dyK ∈ [-1.15, -2.3, -3.45] × 行高`。行从 -1.15 起，不再贴 0——贴底边那一行会被底部史志条压住一半。

**实测（本地 publish，中文 1600 帧）**
- 800×360、640×320、844×390：14/14 个政权名，0 报错；v368 同参数是 12/14。
- 回归：366×800 / 393×851 / 1440×900 均 14/14；1000 帧 366 宽 17 条；印地语 1050 帧 393 宽 14 条。全部 0 报错。
- 代价：南端三个名字在底部堆成一行，潘地亚被挤到半岛中段东侧（不在它真实的尖端）——裁切本身必然如此，
  比「名字整条不见」好；真要看位置得拖图或双指放大。

**交付值（v369）**
- `BUILDNO="v369"`、`CACHE=bharat-v369-1`、`MIRC=bharat-v369-mir`、`version.json={"build":"bharat369","date":"2026-12-30"}`。
- `js/app.js` → `https://aka.doubaocdn.com/s/dVJ55wo5UE?gz=1`（gz 169 985 B，md5 `e7bebfcdf322ea5407807f8736546958`，回取一致；未压 501 595 B，md5 `dd463f5ae2aa235dea7676bf1a899073`）。
- 其余 34 条链（boot/底图/核心包/28 快照/bio）沿用 22:1x 那次周刷，未到期。
- 秒开入口 → `https://aka.doubaocdn.com/s/IPe2pZsJbP`（208 761 B，回取与 `publish/fast.html` 逐字节一致）。
- Pages 推送 `8f59a23`；线上轮询第 3 次命中 `v369"`。
- **线上实测**：393×851 安卓 UA 正式站 `__BUILD`=v369、首屏到地图可见 **3.02 s**、河名 7 条、14/14 名字、0 个 4xx、0 报错；
  800×360 桌面 UA + `?year=1600&lang=zh`：**4.15 s**、14/14 名字；秒开入口 393 宽 **1.45 s**、aka 6 条、0 报错。
- 坑：秒开入口认的是首帧（4 个政权名），不认 URL 里的 `year` 参数——拿它测 1600 帧会等到超时（本轮误等 44 s），测它只看 `__BUILD` 和首帧时间。

---

## 46. v370–v374：短链过期不再整块坏 + 窄屏河名 4 px 的真因

**缘起**：台账上还剩两个「需用户表态」的取舍项，其中「`/fast.html` 要不要退休」压着一条没验证的假设——`fast-bios.json`（人物包 114 MB）每周都得重传，是不是非传不可。查完 shim 源码，答案是**过期就等于坏**：`data/bio-*.json` 那条分支只 `BI` + `Range` 取完 `.text()` 就塞回一个 200 Response，没有任何 `r.ok` 判断。短链一过 7 天返回 403，正文是错误页，JSON.parse 直接抛，人物志整块打不开。所以本轮不加功能、先补兜底。

**改动一：`make_fast.py` 的 shim 加 `fb(u,k,o)` 回落**

```js
function fb(u,k,o){return OF.call(window,u,o).then(function(r){if(!r||!r.ok)throw 0;return r;})
.catch(function(){return OF.call(window,F+k);});}
```

- 帧：`fb(FR[k], k, o)`；人物：`fb(BI, k, {headers:{Range:"bytes=a-b"}})` 再判一眼正文是否以 `[`/`{` 开头，不对就回落。
- **回落必须丢 headers**：第一版写成 `OF.call(window,F+k,o)`，`o` 里还带着 `Range: bytes=4018688-4464408`，打到 github.io 的 `data/bio-9.json` 上直接 416（该文件只有 445 KB），再被 app 重试一次才 200，白白多一跳。改成不传 options 后单跳 200。
- 实测（把 `BI` 与首帧链都换成已死的 `oor0ibm4jB`，本地 8941/8942/8943 三个端口分别验）：短链 403 → `data/bio-3.json` 落到 `https://jk150531.github.io/bharat-map/data/bio-3.json` 200，1589 条人物；`bio-9/120/255` 三档 0.8–3.0 s，页面 0 报错。**结论：人物包与 28 帧不必再周周重传**，过期只降速不坏页；`/fast.html` 保留，不退休。

**改动二：窄屏河名只有 4 px 高（真 bug，不是取舍）**

线上 393×851 量 `#gl-rivers .river-lbl` 的 `getBoundingClientRect().height` 只有 **4 px**，`transform` 里根本没有 `scale(...)`（只有 `translate`），而同屏政权名 16–24 px、本地副本同样参数却是 12 px。两处叠加：

1. `rootScaleA()` 的缓存只按 `transform.k` 做键。冷启动时 `#atlas` 宽度还是 0 / `getScreenCTM()` 返回单位矩阵，算出的 `v=1` 被**按 k 缓存住**，之后同一个 k 永远返回 1 → 字号下限 `floor/(fs*ROOT_A)` 全部按 1.0 算，等于没有下限。
2. `applyLabelScale` 的 2% 门（`|k-lastLabelK|/lastLabelK < 0.02` 就 `return`）是配套的坑：河网是懒加载后到的，`buildRivers` 那次 `applyLabelScale(true)` 若在 `transform` 就绪前抛错（外面套着 `try{}catch{}` 静默吞掉），后面再调就被 2% 门挡回去，河名一直停在插入时的 `translate` 原样。

三处改法（v372 + v373）：

- `rootScaleA`：缓存键改 `k + ":" + innerWidth`；算出 `v <= 0.03` 时**不写缓存**，直接返回 1 等下次重算。
- `applyLabelScale`：加模块级 `LB_SCALED_OK`，2% 门改成 `if (!force && LB_SCALED_OK && …) return;`，五个 `put()` 全跑完才置 true，中途抛错留 false → 下一次同 k 的调用会重跑。
- `buildRivers` 出口：插完 HTML 直接 `LB_SCALED_OK = false; applyLabelScale(true);`，谁重建河名谁负责补 scale；河网懒加载回调再补 `[0,150,700]` ms 三拍重试。

**改动三：桌面档河名下限 8.2 → 9.2（v374）**

`LBL_FLOOR.river` 原来桌面 8.2 / 窄屏 10.2，800×360 落 9 px、1440 落 14 px，验收口径「河名不低于 10 px」在横屏差 1 px。统一抬到 9.2 后 800×360 实测 10 px，1440 14 px，393 12 px。

**实测（线上 v374，安卓 UA `RMX5062`，`?year=1600&lang=zh`）**

| 视口 | `__BUILD` | 政权名 | 河名最小高 | aka 命中 | 首屏到地图 | 报错 / 4xx |
|---|---|---|---|---|---|---|
| 393×851 | v374 | 14（16 px） | 12 px | 4 | 5.20 s（冷） | 0 / 0 |
| 800×360 | v374 | 14（15 px） | 10 px | 4 | 2.46 s | 0 / 0 |
| 1440×900 | v374 | 14（15 px） | 14 px | 3 | 2.53 s | 0 / 0 |
| 秒开入口 393 | v374 | 4（首帧，18 px） | 13 px | 11 | 1.18 s | 0 / 0 |

相同的 393 参数在 v373 之前是 `rmin=4`、`rivTr` 无 scale；v373 之后同一台机器连跑三遍本地副本稳定 11 px，线上 12 px。

**交付值（v374）**

- `BUILDNO="v374"`、`CACHE=bharat-v374-1`、`MIRC=bharat-v374-mir`、`version.json={"build":"bharat374","date":"2026-12-30"}`。
- `js/app.js` → `https://aka.doubaocdn.com/s/GJ8thmTY3d?gz=1`（gz 170 066 B，md5 `d40ba0470cef7f38e69803189f737f0b`，回取 200 一致；未压 501 647 B）。
- 秒开入口 → `https://aka.doubaocdn.com/s/1rOnrVGyyN`（209 071 B，md5 `9b4ee7de67e84fa526571d8581cd2fff`，回取逐字节一致）。
- 中间版本链（24 小时内已废，别再用）：`QRHcesVRPU`（v371 app）、`Sz6JeQsEda`（v372 app）、`RGg8SZj1NO`（v373 app）、`ZzqdO6qmiM`（v370 fast）、`BMGNF3ZWfS`（v371 fast）、`Gpozb3Opno`（v372 fast）、`pbUjzCvkgJ`（v373 fast）。
- Pages 推送：v370 `691e033`、v371 `4c9fff9`、v372 `4a1647c`、v373 `5fb8751`、v374 `74ba3d0`。
- boot.json / 底图 / 核心包 / 28 快照 / 人物包 均沿用 22:1x 周刷，未到期。

**坑（新增）**

- 验证前先看端口有没有被上一轮的 `http.server` 占着：`pgrep -f http.server` 会看到 cwd 指向 `(deleted)` 的僵尸服务，新起的 `python3 -m http.server 8896` 直接 "Address already in use" 但 `nohup` 把报错写进日志，`curl` 拿到的还是**旧目录**的内容（本轮拿旧副本排出个「v370 里 __BUILD 还是 v368」的假象，白折腾两轮）。换端口没用，得先看 `pgrep` 的 cwd。
- Playwright 浏览器在这台 vm 上默认路径是 `chromium_headless_shell-1260`（不存在），实际装的是 1169；直接 `executable_path="/usr/local/bin/chromium"`。
- Pages 首批请求 503（`upstream connect error`）会同时打在 `index.html` 和某个 `data/snap/*.json` 上，页面上表现为一条 `Unexpected token 'u', "upstream c"...` 的 pageerror、首屏时间从 2.5 s 涨到 26–34 s。别把这句当代码报错，重开即好。

---

## §47 v375：秒开入口不再是一次性链接（fast.html 上 Pages + 同源兜底）

**问题**：`publish/fast.html` 本身就是一条 aka 短链，7 天过期就 404。正式站 `index.html` 有过期后回落 github.io 的加载器，但**秒开入口自己过期后没有任何退路**——分享出去、存到桌面的那个地址一周后就是死链。另外 `make_fast.py` 第 4 步把 `urls.push("js/app.js?v=" + B)` 整条替换成了 CDN 短链，把同源那一档删掉了，即使 fast.html 挂在 Pages 上也一样：短链一死就白屏。

**改法（两处，都不动数据层）**

1. `make_fast.py` 第 4 步保留同源档，改成两档并列：
   ```python
   html = html.replace('urls.push("js/app.js?v=" + B);',
                       'urls.push("%s"); urls.push("js/app.js?v=" + B);' % CDN.get("js/app.js", "js/app.js"))
   ```
   产物里顺序为 `urls.push(CDNU) → aka 短链 → "js/app.js?v=" + B → MIR + "js/app.js?v=" + B`。短链 403/404 → 同源那份 `js/app.js` 顶上（本地死链实测：死链 403 两次、同源 7 ms 接手、`__BUILD` 正常、河名 13–15 px、0 pageerror）。
2. `deploy_pages.sh` 顺手把 `publish/fast.html` 搬到 Pages 根：
   ```bash
   if [ -f "$ROOT/publish/fast.html" ]; then cp "$ROOT/publish/fast.html" "$WORK/fast.html"; fi
   ```
   于是 `https://jk150531.github.io/bharat-map/fast.html` 是**永久地址**；aka 短链只当加速入口，过期了也只是慢，不会死。

**v375 实测（2026-12-31 00:1x，393×851 安卓 UA，除 800/1440 另注）**

| 入口 | `__BUILD` | 政权名 | 河名 | aka 命中 | 首屏到地图 | 报错/4xx |
| --- | --- | --- | --- | --- | --- | --- |
| 正式站 idx 393 | v375 | 14 个 / 最小 16 px | 7 条 / 最小 11 px | 4 | 6.31 s（冷） | 0 / 0 |
| Pages `/fast.html` | v375 | 4 个 / 18 px | 7 条 / 13 px | 11 | 6.02 s | 0 / 0 |
| aka 秒开 `ahCS7EA6LA` | v375 | 4 个 / 18 px | 7 条 / 13 px | 11 | **1.23 s** | 0 / 0 |
| idx 800×360 | v375 | 14 个 / 15 px | 18 / 最小 10 px | 4 | 4.10 s | 0 / 0 |
| idx 1440×900 | v375 | 14 个 / 15 px | 18 / 最小 14 px | 3 | 2.95 s | 0 / 0 |

Pages 上那份 `/fast.html` 首屏 6.02 s、aka 同内容 1.23 s，差的是 Pages 的 TTFB——这就是短链存在的理由，也是为什么两档要并列而不是二选一。

**v375 短链（2026-12-31 起 7 天）**：`js/app.js` = `FTCVsGQJ41?gz=1`（170 066 B，md5 7ef9fb009add，回取 200 一致）、`data/boot.json` = `JNy7fnsXyS?gz=1`（188 551 B，e7da706fa48c）、`relief-m.jpg` = `HCk2ZoDbbe`（87 165 B，c8e9c6905ca8）、`relief.jpg` = `qRV3MJRBHm`（591 921 B，b778b309b005）、秒开入口 `ahCS7EA6LA`（209 102 B，c02d79346bbb）。`relief-m.webp` 仍用 `5IeTKnDWvc`（未到期）。核心包 / 28 帧 / 人物包沿用 00:1x 前周刷的那套（`6JKnrPGI0X`、`1QqvrXU68L`、帧全表）。

---

## §48 master 推不上去的真因：GH001 大文件，不是权限（v375 后闭环）

**症状**：`git push origin master` 一直被拒，报 `remote: pre-receive hook declined`，前后记过两次「hook 拒绝」，一直当成权限/分支保护问题绕过（线上只靠 `deploy_pages.sh` 推 Pages）。

**真因（本轮拿到完整报错）**：

```
remote: error: GH001: Large files detected. You may want to try Git Large File Storage
remote: pre-receive hook declined
 ! [remote rejected] master -> master (pre-receive hook declined)
```

即**历史里有超过 100 MB 的 blob**：`data/person-bio.json` 114 053 603 B、`data/persons.json` 51 788 621 B。GitHub 在 pre-receive 阶段就拒，改分支名/加权限都没用；`.git` 已经 1.1 G，整条历史重写成本高、也没必要。

**改法**：另推一棵「当前源码树」的孤儿提交到 `src-mirror` 分支，不含历史、不含 `publish/`、不含 `node_modules`、不含那两个大 JSON。

```bash
bash push_mirror.sh "vNNN"     # 每次重打一棵树，170 个文件 / 27.4 MB，-f 强推
```

脚本用独立 `GIT_INDEX_FILE=/tmp/idx.src.$$` + `git commit-tree` + `git update-ref`，**不切换工作区、不动 master、不动 HEAD**；因为是孤儿提交（与上次无共同祖先），必须 `git push -f`。

**本轮结果（2026-12-31 01:2x）**

- 远端：`aa952e0`（首次手工建树）→ `bdfbcfd`（`push_mirror.sh` 跑通后强推覆盖），`git ls-remote origin refs/heads/src-mirror` 与本地 `git rev-parse src-mirror` 一致。
- 异地取证：`git init` 空目录 + `git fetch --depth 1 o src-mirror` 取出 170 个文件，`js/app.js` md5 `68323246c6e67dc2432fb07f5176484f` 与本地逐字节一致；`刷新CDN说明.md`、`push_mirror.sh` 都在。
- `main`（Pages 侧）仍是 `444fba2`，不受影响。

**以后**：每周刷完 CDN、跑完 `deploy_pages.sh` 之后补一条 `bash push_mirror.sh "vNNN"`——源码就有异地快照了，别再对着 master 试 push。

---

## §49 v376：横屏整幅图停在 69%、贴左上角（RASTER 补偿没落地）+ 南端一行挤名

**症状**（800×360 / 844×390 / 1440 桌面都有）：地图只占舞台的 69%，右、下各空出 31% 纸底；南端哲罗 / 潘地亚 / 僧伽罗 / 毗奢耶那伽罗 四个名字挤在一条线上互相压字。

**根因一：`transform: none`。** `LITE>=1` 时 `RASTER=1.45`，`#atlas` 被写成 `width:100/1.45%`（800 宽的舞台里实测 552 px）。补偿的 `scale(k*RASTER)` 只在 `applyTransform()` 里加，而首帧那条分支是：

```js
if (!portrait && !viewFromUrl) { const mk = minK(); if (mk < 0.999) { … applyTransform(); } }
```

`minK()` = `min(1, max(0.5, min(W/b.w, H/b.h)))`，此处 `W/b.w = 800/552 = 1.45`，被 `min(1, …)` 夹成 **1**，`mk < 0.999` 不成立 → 整段跳过 → 永远 `transform: none`、图停在 552×161。竖屏分支早有同样注释（「整幅图停在 69% 大小、贴着左上角」）并已修，横屏这条漏了。

**根因二：clamp 会把首帧推走。** 第一版改成无条件 `applyTransform()`，图变成 800 宽但被 `translate(124, 36)` 推到右下、南端整块裁在舞台外。因为 `clampTransform()` 用 `naturalBox()` = 「当前未补偿的矩形 ÷ k」，此刻 `cw = 552 < 800`，于是按居中算 `x = (800-552)/2 = 124`。首帧不能用 clamp。

**改法（三处，都在 `fitView` 内）**

1. 宽扁分支保留主带 ×1.85 与 `H ≤ ch*1.06`，追加底边呼吸：`padBotU = (舞台高 × 0.12) / pxU`（233 → 28 px、263 → 32 px），`H0` 不动、`H = H0 + padBotU`、`W = H*aspect`、`wideTop = ccy - H0/2`，顶边钉住只往下长。
2. `if (wideTop != null) { y0 = wideTop; x0 = proj.x((P_L+P_R)/2) - W/2; }`：横向按主带中点居中（原来用 `CONTENT_BOX` 中心，东侧远陆把中心拉东，印度本体贴屏左）。
3. 非竖屏首帧：`transform.k = minK(); x=y=0;` 然后**绕开 clamp** 直接写 `style.transform = translate(0,0) scale(k*RASTER)`，再 `applyLabelScale(true)`；`window.__camZoomed = 1` 保证后续手势走正常 clamp。

**v376 线上实测（2026-12-31 02:3x，安卓 UA，`?year=1600&lang=zh`）**

| 视口 | 舞台 | `#atlas` | 名字 | 重叠 | 河名 | aka | 首屏到地图 | 报错/4xx |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 800×360 | 800×233 | **800×233** | 14 | **0**（改前 7） | 18 / 最小 10 px | 4 | 2.92 s | 0 / 0 |
| 844×390 | 844×263 | **844×263** | 14 | **0**（改前 8） | 18 / 10 px | 4 | 2.27 s | 0 / 0 |
| 1440×900 | 1096×762 | **1096×762** | 14 | 0 | 18 / 12 px | 3 | 3.33 s | 0 / 1×503（Pages 冷启动，重开即好） |
| 393×851 | 393×706 | 393×706 | 14 | **0**（改前 2） | 7 / 11 px | 4 | 2.03 s | 0 / 0 |

重叠判据与页面自带的 `declashLabelsNow` 同口径：矩形交叠宽 > 6 px 且高 > 3 px（6 的 0.5 倍）才算撞车。改前基线（`git show HEAD:js/app.js` 起同一套脚本量）800 = 7 处、844 = 8 处、393 = 2 处。

**v376 短链**：`js/app.js` = `VkMUCbf4W8?gz=1`（170 186 B，md5 4b1dbad6b9b2，回取 200 一致）；boot / 两张底图 / 秒开入口沿用 00:15 那套（`JNy7fnsXyS`、`HCk2ZoDbbe`、`qRV3MJRBHm`、`ahCS7EA6LA`）。Pages 推送 `5509235`。

**遗留（下一轮）**：800×360 上 `哲罗` 与 `毗奢耶那伽罗` 矩形不相交但紧贴（0 间距），读起来像「哲罗毗奢耶那伽罗」。给它俩加 6–8 px 最小间距就得动避让的「保留框」膨胀，别用 `tol` 那个数——`tol` 一变会把名字整条 `visibility:hidden` 掉（14 变 13）。另：南端尖端（Kanyakumari）在 800×360 仍贴底边。

## 五十、v377：名字最小间距（搬框不隐字）＋南端按地物收口

**病根一：贴死但不重叠的两条字，读起来是一串。** 800×360 上 `哲罗` 右沿离 `毗奢耶那伽罗` 只有 1 px，屏幕上读成「哲罗毗奢耶那伽罗」。`declashLabelsNow` 的 `tol = 6` 只管「交叠超过 6 px 才隐」，0–5 px 的缝一律放过；而把 `tol` 抬到 8 会把整条 `visibility:hidden`（14 变 13，就是真机那句「好多都没有字」）。

**改法：`tol` 不动，把后一条搬开。** 在 `declashLabelsNow` 里加第二趟：第一趟照旧只决定谁隐（可见集合一个字都不变），第二趟对每个可见框找「横向缝 < `MIN_GAP`(8) 且纵向叠着」的邻居，按位移从小到大试 `+dx / -dx`，要求不越舞台、不撞**第一趟里任何可见框**、位移 ≤ 12 px；成功就写回 `transform` 并 `el.__nd = 1`，下一趟开头按 `dataset.lx/ly` 复原。

四个坑（都是实测踩出来的）：

1. **只许左右挪。** 第一版给了上下两个方向、上限 34 px，800 宽上「潘地亚 / 毗奢耶那伽罗 / 哲罗 / 僧伽罗」被推成一条对角斜阶梯，名字离开自己的领地，比贴着读还糟。改成纯横向、上限 12 px 才收敛。
2. **必须两趟。** 一趟里「边隐边挪」会让挪过去的框压掉后面那条：800 宽实测就这样丢过 `孟加拉湾`（base 可见、v377 首版 hidden）。第二趟的候选框要拿第一趟的**全部**可见框去撞，被压的是谁都不行。
3. **搬不动不能隐。** `nudgeBox` 失败一律保持原位（旧行为就是保留），隐掉等于白丢一条字。周界候选全被否时（`马尔瓦尔`/`锡瓦利克`、`盐岭`/`奇纳布河` 这类）就维持原样。
4. `getScreenCTM()` 只在真的要挪的那两三条上取，别放进循环——它是避让里最贵的一次调用。

**病根二：南端被 SVG 底边平切。** `FIT_BOX` 的南界只到大盘腰部，哲罗/潘地亚与锡兰的南沿在它下面：800×360 实测潘地亚框底 317 px、锡兰 340 px，而舞台底只有 277 px —— 次大陆尖端和锡兰被平切 40 / 63 px（截图上是齐刷刷一条切口）。上一轮加的 `padBotU`（12%）救的只是「名字挤一行」，救不了地物。

**改法：按真实地物收口。** 宽扁分支在 `padBotU` 之后追加：

```js
const botNeed = proj.y(5.9) + (r.height * 0.01) / Math.max(pxU, 1e-6) - (wideTop + H);
if (botNeed > 0) { H = H + botNeed; W = H * aspect; }
```

`5.9` 是锡兰南端 Dondra Head（5.87°N），再留 1% 舞台高。顶边仍钉在 `wideTop`，宽高同步伸缩，所以是**整体缩小**而不是拉伸。代价：宽扁窗里陆地占屏宽从 76% 降到约 65%，河名在 800/844 各少 1–2 条；换来的是整幅次大陆＋锡兰完整、`clip = 0`，比例尺自动从 500 km 变 1000 km。

**v377 线上实测（2026-12-31 03:4x，安卓 UA，`?year=1600&lang=zh`）**

| 视口 | 舞台 | `#atlas` | 名字 | 重叠 | 近贴(<6 px) | 河名 | 南端裁切 | aka | 首屏到地图 | 报错/4xx |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 800×360 | 800×233 | 800×233 | 14 | **0** | 1 | 7 / 最小 10 px | **0**（改前 40 px） | 4 | 4.64 s | 0 / 0 |
| 844×390 | 844×263 | 844×263 | 14 | **0** | 2 | 9 / 10 px | **0**（改前 23 px） | 4 | 3.25 s | 0 / 0 |
| 393×851 | 393×706 | 393×706 | 14 | **0** | 2 | 3 / 12 px | 0 | 4 | 3.42 s | 0 / 0 |
| 1440×900 | 1096×762 | 1096×762 | 14 | **0**（改前 2） | 1 | 13 / 14 px | 0 | 3 | 2.37 s | 0 / 0 |

**v377 短链**：`js/app.js` = `CfWONJXQzr?gz=1`（170 606 B，md5 b331e98db83ec3fd）、`data/boot.json` = `7uF550oj7U?gz=1`（188 551 B，md5 1731669fc4b826）、`assets/relief-m.jpg` = `iXa3n1RbZZ`（87 165 B，c8e9c6905ca8）、`assets/relief.jpg` = `RkyWEDg5sf`（591 921 B，b778b309b005）；`relief-m.webp` 沿用 `5IeTKnDWvc`。四条都 `curl -sL` 回取 200 且 md5 与本地一致。Pages 推送 `0fa7226`。

**遗留（下一轮）**：393 竖屏 1600 帧河名只剩 3 条（`LBL_FLOOR_N` 抬到 10.2 后地盘不够）；`不丹|锡金` 四个视口都贴近（基线同样存在）；`孟买`/`哥达瓦里河` 在 393 缝 0–3 px，横向搬框的 12 px 上限不够。真机验收仍无证据（家机 `adb devices` 空）。

## 51 · v378：手机档那层「空 clip」把河网/河名/站点全抹掉了（2026-12-31）

### 病根（这轮最要紧的一条，之前每轮量测都漏）
`index.html` 第 232 行 `<clipPath id="landClip"><path id="land-clip"/></clipPath>` 是个空路径，
`#gl-rivers / #gl-quiz / #gl-sites / #gl-events / #gl-region-labels / #gl-passes` 六层都挂着
`clip-path="url(#landClip)"`。桌面档会在 `loadFrame` 里把 2909 点的陆地轮廓写进 `#land-clip`，
但手机档为了省这条路径（`phoneRelief0 = LITE>=1 || innerWidth<760`）**故意不写 d**，
于是 clip 区域为空 —— 这六层在 <760 px 的屏上**什么都没画**：

- 河网线、河名（恒河/印度河/…）、站点名（菩提伽耶/苏拉特/科纳拉克…）、山口、区域注记全部隐形；
- 但节点还在、`getBoundingClientRect()` 有宽高、`visibility` 是空的，
  所以历轮量测脚本报「河名 12 px、站点可见」，肉眼是空白的 —— 这也是「真机缺字」一直查不出来的根。

判据：截单个元素（`locator.screenshot()`）是纯色块、或去掉 `clip-path` 后同一区域突然出现河线，
就说明踩到了空 clip。

### 修法
`phoneRelief` 分支里除了 `#relief-img` 摘 clip，把这六层的 `clip-path` 一并摘掉
（`#veil` 那层 14% 纸色仍保留 clip，摘了会把海面一起染色）：

```js
["gl-rivers","gl-quiz","gl-sites","gl-events","gl-region-labels","gl-passes"].forEach(id => {
  const n = document.getElementById(id); if (n) n.removeAttribute("clip-path");
});
```

代价：手机档河道线会略微画到岸外（原来被陆地 clip 收着），换来的是整层从「不存在」变成「可见」。

### 同轮补的三条避让（都不是主因，但都被空 clip 掩盖着）
1. **河名垂直错开**：`declashLabelsNow` 主循环里河名（第 4 组）压到国名/地名时，先试纯竖挪
   （`nudgeRiver`，上限 `min(16px, 1.4×字高)`），错不开才隐；国名/地名一律不动。
2. **竖偏移要持久化**：只改 `transform` 的话，下一次 `applyLabelScale` 的 `put()` 会按
   `dataset.lx/ly` 重写回基准位置 —— 挪成功过、随后被抹掉，可见性却已放过，屏上就是两条字压在一起。
   改成写 `el.__oy`（用户单位），`put()` 按 `ly+__oy` 写出；`lblBaseReset` 每趟开头把 `__oy` 清零重算，避免逐趟漂移。
3. **屏幕位移→用户单位的换算错了**：节点是 `translate(a b) scale(s)`，`translate` 写在父坐标系里，
   换算是 `d / (m.a|m.d / s)` 而不是 `d / (m.a|m.d)`。s≈3.48 时 v377 实际只挪了意图的 29%，
   12 px 上限等于 3–4 px，「纳尔默达河/曼杜」那条 5 px 交叠一直挪不开。修完横向上限按 `1.4×字高` 给。
4. **避让欠账**：手势/动画进行中 `CAM_BUSY` 会跳过避让，可下一轮 `applyLabelScale` 又因 k 没变被 2% 门早退，
   避让就一直欠着（1440 首次进站留下 5 组交叠）。加 `LBL_DIRTY`：被挡下就置 1，早退分支里补跑一次；
   首屏补拍从 `[0,150,700]` 扩到 `[0,150,700,1400,2400]`（入场缩放约 1.8 s 才停）。
5. 河名这一档的容差收紧到 2 px（`hitOthers(b2, kept, -1, 2)`）：按「横缝 6、竖压 3」放行会留下
   3.4 px 的贴边，肉眼就是两行压在一起。

### 四口实测（线上 v376 → v378）
| 视口 | 国名 | 重叠 | 近贴对 | 河名（前） | 河名最小高 | 南端裁切 | aka | 首屏到地图 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 393×851 | 14 | 0 | 1 | 4（3，且全隐） | 12 px | 0 | 4 | 2.51 s |
| 800×360 | 14 | 0 | 1 | 9（7） | 10 px | 0 | 4 | 2.97 s |
| 844×390 | 14 | 0 | 2 | 11–12（7） | 10 px | 0 | 4 | 1.97–4.35 s（部署后首测 13.75 s 是 Pages 冷启动，复测不复现） |
| 1440×900 | 14 | 0（2） | 0 | 17（15） | 14 px | 0 | 3 | 2.57 s |

0 pageerror、0 个 4xx；三连测同 URL 河道/重叠数完全一致（改前会差 1 条河名、2 组交叠）。

### v378 短链
- `js/app.js` → `https://aka.doubaocdn.com/s/v9OVaa4gBl?gz=1`（171 008 B，md5 `a2abb56b4fa8`）
- `data/boot.json` → `https://aka.doubaocdn.com/s/ApsDDcnuSx?gz=1`（188 551 B，`3ae6bab46cb5`）
- `assets/relief-m.jpg` → `https://aka.doubaocdn.com/s/6pvRsYUoL3`（87 165 B，`c8e9c6905ca8`）
- `assets/relief.jpg` → `https://aka.doubaocdn.com/s/xkEN6weKBU`（591 921 B，`b778b309b005`）
- `assets/relief-m.webp` 未到期，沿用 `5IeTKnDWvc`
- 已废：`CfWONJXQzr`（v377 app）、`7uF550oj7U`（v377 boot）、`iXa3n1RbZZ`（旧 relief-m）、`RkyWEDg5sf`（旧 relief）

Pages 推送 `ac99acc`。

### 遗留
- 393 竖屏 1600 帧河名 4 条（7 个候选，3 条被站点/国名压掉）；`孟买`/`苏拉特` 竖缝 7 px、`艾哈迈达巴德`/`苏拉特` 5 px 仍偏挤。
- 844 `盐岭`/`奇纳布河` 缝 −4 px、800 `僧伽罗`/`哲罗` 缝 −3 px：都是「横压 3–4 px、竖压不足 3 px」，本身不算交叠。
- 真机验收（v364 起「真机缺字」）仍无证据；本轮确认了手机档整层隐形这条根，真机复测应重点看河线与站点名是否出现。

## 52. v379：手机档河网按「抽稀海岸线」回裁（岸外河段不再浮在海上）

### 病根
v378 把 `#gl-rivers / gl-quiz / gl-sites / gl-events / gl-region-labels / gl-passes` 六层的空 `clip-path` 全摘了——不摘整个手机档什么都不画。但河网本来是靠这条 clip 停在岸边的：`data/rivers.json` 里混着塔里木河、雅鲁藏布、锡尔河、叶尔羌这些境外河段，桌面档一直被 `url(#landClip)` 裁掉，摘了 clip 之后它们全画在海上/纸底上。

实测口径（`rivers.json` 73 条线，按 0.05° 步长采样 19 988 个点，用 `land.json` 的 38 个多边形做射线法点在多边形内判定）：

| 项 | 数 |
| --- | --- |
| 采样点落在陆地外 | 9 661 / 19 988 = **48.3%** |
| 抽稀轮廓（tol 3 用户单位，613 点）与全量轮廓判定不一致 | 235 / 19 988 = **1.18%** |

一半的河段本来就不该画。名字/站点/山口/区域注记不裁（不会有半条字被切），只有河网这一层需要边界。

### 修法
- 新增 `dpRings(pts, tolU)` + `pathOfCoarse(geom, tolU)`：Douglas–Peucker，容差 3 用户单位（≈0.09°，393 宽首屏 10 px/度时是 0.9 px）。
- 只在 `phoneRelief` 分支里执行：`#land-clip` 写抽稀后的 d（613 点 / 7 743 B，全量是 2 870 点 / 36 140 B），再把 `clip-path="url(#landClip)"` 单独挂回 `#gl-rivers`。其余五层保持不裁。
- 桌面非轻量档一行没动：`#land-clip` 仍是 2 870 点全量（1440 桌面 UA 实测 `landPts=2870 / 36 140 B`）。

### 判据
- 线上/本地 393、800、844 三档 `#gl-rivers` 的 `clip-path` 必须是 `url(#landClip)`，`#land-clip` 的 d 里 M/L 计数 613；
- 截图对比（同一帧，只摘掉河网层的 clip-path）：393 全屏像素差 **0.56%**（7 529 / 1 337 772），差异集中在克什米尔以北、孟加拉以东这类境外河段；
- 河名条数与 v378 逐档相同（4 / 9 / 11 / 17），说明裁的是线、不是字。

### 重绘代价
4 倍 CPU 降速下，对 `#gl-rivers` 层做 40 次强制重绘：挂抽稀 clip **17.07 ms/次**，不挂 16.63 ms/次，差 +0.44 ms（+2.6%）。全量 2 870 点路径的 clip 曾占手机缩放开销的 1/3，抽稀版没有把这个代价带回来。

### v379 线上四口（`?year=1600&lang=zh`，安卓 UA）

| 视口 | 名字 | 重叠 | near | 河名条数 | 河名最小高 | aka 命中 | 首屏到地图 | clip |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 393×851 | 14 | 0 | 1 | 4 | 12 px | 4 | 2.16 s | 0 |
| 800×360 | 14 | 0 | 1 | 9 | 10 px | 4 | 2.21 s | 0 |
| 844×390 | 14 | 0 | 2 | 11 | 10 px | 4 | 2.00 s | 0 |
| 1440×900 | 14 | 0 | 0 | 17 | 14 px | 3 | 2.38 s | 0 |

0 pageerror、0 个 4xx。

### v379 短链（本轮到 2026-01-07 前后到期）
| 资源 | 短链 | 字节 | md5 |
| --- | --- | --- | --- |
| app.js | `pYDOFzNupY?gz=1` | 171 439 | b1d69600b3e2c4cb7d4ed79ac9ac3937 |
| boot.json | `2kkMwe2nBv?gz=1` | 188 551 | d126aefa8e8cb579bb2b654e1723f124 |
| relief-m.jpg | `t9sMilwRrx` | 87 165 | c8e9c6905ca83925980e0430c288e080 |
| relief.jpg | `W4OdcG6WoY` | 591 921 | b778b309b005478c14784563b3f9bc77 |

四条 `curl -sL` 回取 200 且 md5 全一致；`relief-m.webp` 未到期，沿用 `5IeTKnDWvc`。已废：`v9OVaa4gBl`、`ApsDDcnuSx`、`6pvRsYUoL3`、`xkEN6weKBU`（v378）。Pages 推送 `b32d41f`。

### 遗留
- 393 竖屏 1600 帧河名仍 4 条（7 个候选，3 条被站点/国名压掉）；`孟买`/`苏拉特` 竖缝 7 px、`艾哈迈达巴德`/`苏拉特` 5 px 偏挤。
- 844 `盐岭`/`奇纳布河` 缝 −4 px、800 `僧伽罗`/`哲罗` 缝 −3 px；1440 `木尔坦`/`苏莱曼山` 缝 2 px。
- 真机验收仍缺证据（家机 `adb devices` 为空）。

## 53. v380：窄屏河名被城市名「上下夹死」＋河线裁剪改挂子组（2026-12-31）

### 病根一：`__cl` 一旦置 1 就永不复核
`declashLabelsNow` 的隐藏分支写的是 `if (!el.__cl && gi === 3 && nudgeRiver(...))`，而 `lblBaseReset` 只清 `__nd/__oy/__ox`，**不清 `__cl`**。首屏入场缩放某一拍把河名判隐之后，k 稳定了也不再试，所以 393 竖屏 1600 帧只有 4 条河名（候选 7 条）。
改法：河名每趟都重试，挪成功即 `el.__cl = 0; el.style.visibility = ""`。

### 病根二：被城市名上下夹住时，纯竖挪 / 纯横挪都无解
`/tmp/probe_sh.py` 枚举 d=2..26 双向候选：挡 `纳尔默达河` 的是上方 `艾哈迈达巴德` + 下方 `苏拉特`（往下 4 px 又撞 `苏拉特`）；挡 `克里希纳河` 的是 `戈尔孔达` + `比贾普尔`。整个 2..26 区间左右上下全被压。
`/tmp/probe_grid.py` 网格搜（dx ±60/步 4，dy ±26/步 2）证明空位存在：纳尔默达河 **(+12, −18)**、克里希纳河 **(−20, +20)** —— 空位是二维的，原逻辑只走单轴。

### 改法
- `nudgeRiver` 改成按「离锚点最近」搜二维空位：先纯竖（`limV = min(26, max(12, 2×字高))`）→ 再纯横（`limH = min(28, max(12, 0.55×字宽))`）→ 再斜向（dx 4..limH 步 2 × dy 2..limV 步 2，`hypot ≤ 30`），按 `hypot` 升序、同距优先 |dx| 小者；净空门槛 `hitOthers(b2, kept, -1, 4)`；总位移 > 30 px 宁可保持隐藏。
- 偏移持久化：`__ox` 与 `__oy` 都写进节点，`applyLabelScale` 的 `put()` 用 `lx+__ox` / `ly+__oy` 写 transform；`lblBaseReset` 一并清零；隐掉分支也清。
- 第二趟 `nudgeBox` 落点校验从 `tol`(6) 收到 `max(0, tol-2)`(4)：原来搬完还允许横向压 5 px，800 上 `奇塔库特高原` 就是被搬进 `米佐山` 5 px 才贴上的。

### 病根三：河名 text 和河线同层，被陆地 clip 切掉半个字
v379 把抽稀海岸线挂回 `#gl-rivers` 整层 —— 河名 `<text>` 也在这层里，于是贴海岸的河名被按陆地多边形切开：线上 393 实测 `布拉马普特拉河` 只剩「特拉河」、`克里希纳河` 只剩「里希纳河」。
改法：`#gl-rivers` 不再挂 clip，河线包进子组 `<g class="river-paths">`，clip 只挂子组（`RIVER_CLIP_ON` + `applyRiverClip()`，手机与桌面都走这条）。实测 `#gl-rivers` 的 `clip-path` 为 `none`、`.river-paths` 为 `url(#landClip)`，手机 `landClip d` 7 743 B / 613 点、桌面仍是 36 140 B / 2 870 点全量。

### 被否决的两个变体
- **净空 2 px 版**：393 7/7、800 15、844 15。比 4 px 版少一条（844），贴边更多，弃。
- **第二趟 `nudgeBox` 跳过已带 `__ox/__oy` 的河名**：以为能减少搬框冲突，实测变差（844 near 3、393 near 2、1440 near 2）——第一趟给的 4 px 净空小于 near 阈值 6，没人再拉大。已回滚。

### v380 线上四口（`?year=1600&lang=zh`，安卓 UA）

| 视口 | 名字 | 重叠 | near | 河名条数（v379） | 河名最小高 | aka 命中 | 首屏到地图 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 393×851 | 14 | 0 | 1 | **7**（4） | 12 px | 4 | 2.41 s |
| 800×360 | 14 | 0 | 2 | **14**（9） | 10 px | 4 | 1.96 s |
| 844×390 | 14 | 0 | 2 | **16**（11） | 10 px | 4 | 1.89 s |
| 1440×900 | 14 | 0 | 1 | **18**（17） | 14 px | 3 | 2.59 s |

0 pageerror、0 个 4xx（首轮 844 出现过一次 `data/snap/f_mughal_1700.json` 503，重试 2 次均 200，属 Pages 瞬时）。

### v380 短链（本轮到 2026-01-07 前后到期）
| 资源 | 短链 | 字节 | md5 |
| --- | --- | --- | --- |
| app.js | `F5kBGbIirr?gz=1` | 171 743 | 658a99d018fb8135503eee8fad10f724 |
| boot.json | `LduCPGqgEy?gz=1` | 188 551 | a5b682f377142a4e7b3c8fc6c94884a3 |
| relief-m.jpg | `rC5VJOeHIG` | 87 165 | c8e9c6905ca83925980e0430c288e080 |
| relief.jpg | `xiDChYEcYf` | 591 921 | b778b309b005478c14784563b3f9bc77 |

`app.js` 上传过两版：先 `cypfz2NWcc`（171 647 / 0102b9d2efc38994f469f5fe289d366f），发现河名被切后改码重传 `F5kBGbIirr`。四条 `curl -sL` 回取 200 且 md5 全一致；`relief-m.webp` 未到期沿用 `5IeTKnDWvc`。已废：`cypfz2NWcc`、`pYDOFzNupY`、`2kkMwe2nBv`、`t9sMilwRrx`、`W4OdcG6WoY`（v379）。Pages 推送 `853ef3a`。

### 遗留
- 800 `温迪亚山`/`奇塔库特高原` 缝 3 px（页面容差 6 px 内）、`僧伽罗`/`哲罗` −3 px；844 `僧伽罗`/`哲罗` 2 px、`盐岭`/`奇纳布河` −4 px；1440 `木尔坦`/`苏莱曼山` 2 px —— 均为口径内或历版遗留。
- 探针字段同名坑：`{t: text, ...box}` 里 `box.t`(top) 会覆盖 `t`(text)，打印出来是数字坐标；键名必须分开。
- 真机验收仍缺证据（家机 `adb devices` 为空、`找手机.ps1` 扫不到 5555）。

## 54. v380 跨帧回归：11 帧 × 2 档逐帧扫河名重叠（2026-12-31）

上面 v380 的四口数字都取自 `year=1600` 单帧。二维空位搜索把河名往斜向搬，风险是「换个帧、邻格全变」才暴露——所以补一轮跨帧扫描。

### 口径
安卓 UA，393×851 与 800×360，`?year=<y>&lang=zh`，每帧等 `#gl-polities path` 后 2.4 s；统计 `#gl-labels text` / `#gl-sites g.site-tag` / `#gl-phys text` / `#gl-rivers .river-lbl` 四层的可见框，**竖向压 >3 px 且横向缝 <2 px 记为贴边、缝 <−3 px 记为重叠**（比线上页面自身容差 6 px 更严）。帧：3300 / 2600 / 1500 / 900 / 600 / 320 / 1206 / 1526 / 1600 / 1707 / 1947。

### 结果

| 帧 | 393 河名 | 393 重叠 | 800 河名 | 800 重叠 | 800 最紧贴边对 |
| --- | --- | --- | --- | --- | --- |
| 3300 | 7 | 0 | 16 | 1 | 巴基斯坦 / 克什米尔 −3（区域注记之间） |
| 2600 | 7 | 0 | 16 | 0 | — |
| 1500 | 6 | 0 | 13 | 0 | — |
| 900 | 7 | 0 | 14 | 0 | 罗湿陀罗拘陀/迦陵那伽 −1、波罗王朝/恒河 −3、东恒伽/萨特普拉 −1、喜马拉雅/亚穆纳河 −1 |
| 600 | 7 | 0 | 14 | 1 | 呾叉始罗 / 盐岭 −4 |
| 320 | 7 | 0 | 13 | 1 | 呾叉始罗 / 盐岭 −4 |
| 1206 | 7 | 0 | 11 | 0 | — |
| 1526 | 6 | 0 | 13 | 0 | — |
| 1600 | 7 | 0 | 14 | 0 | — |
| 1707 | 7 | 0 | 13 | 0 | — |
| 1947 | 7 | 0 | 16 | 0 | — |

- **393 十一帧零重叠**，河名 7 条（1500/1526 六条）。
- **800 只有 3 帧各 1 处 1–4 px 贴边**，且全是跨层（站点×河名、注记×注记）的擦边，在页面自身 6 px 容差内；不是河名互相压。
- 1500/1526 少的都是 `布拉马普特拉河`：它在 393 的自然位 (317–390, 366–377) 与 `锡金 / 不丹 / 伽?` 一带注记重合，纯竖/纯横/斜向在 30 px 内都无空位（1600 能显是因为那一帧上方注记位置不同，给了 oy −56 的竖错开），保持隐藏，非缺陷。

### 结论
v380 的斜向搬名没有把单帧的干净度换成别帧的互相压字；`393 全帧 0 重叠`。真机验收仍 BLOCKED（家机 `adb devices` 为空、`找手机.ps1` 扫不到 5555）。

---

## §55 秒开入口（fast.html）短链必须跟着版本刷新（v380 发现停滞 5 版）

### 现象
v380 全部上线后核对「三处版本」时，前两处对得上，第三处对不上：

| 位置 | 版本 |
| --- | --- |
| 线上 `https://jk150531.github.io/bharat-map/fast.html` | v380 |
| 本地 `publish/fast.html` | v380 |
| aka 秒开短链 `https://aka.doubaocdn.com/s/ahCS7EA6LA` | **v375** |

短链 200 正常、体积 209 102 B 也正常，但内容里 `__BUILD = "v375"`，且内嵌的 boot 短链是 `JNy7fnsXyS`（v377 那一代，已废）。等于手机端走秒开入口拿到的是**五版之前**的站：v376–v380 的窄屏河名修复、河线子组裁剪全没有。

### 病根
`build_publish.py` 每轮重建 `publish/fast.html`，`deploy_pages.sh` 每轮推 Pages，但**秒开短链是一次性上传的快照**，只在「周刷」那一刻上传，不跟着每次发版走。所以 Pages 上的 fast.html 是新的，aka 上的那份停在周刷那天。判「三处一致」时只看 Pages + 本地就漏了这个口。

### 处置（本轮）
```
python3 build_publish.py                       # 已含 make_fast.py，产出 publish/fast.html
# 上传 publish/fast.html → 新短链
https://aka.doubaocdn.com/s/q8lZKBgcmI         # 209 102 B，md5 de7c3d872b1994103e520b3d57e5e06e
```
校验：
- 短链取回与本地 `publish/fast.html` md5 完全一致（`de7c3d872b1994103e520b3d57e5e06e`），`__BUILD = "v380"`。
- 内嵌 4 条 app `F5kBGbIirr?gz=1`、2 条 boot `LduCPGqgEy?gz=1`、底图 `xiDChYEcYf?p=v380`，全是 v380 现役链。
- 实跑（安卓 UA、Playwright）：

| 视口 | build | 河名 | 首屏到地图 |
| --- | --- | --- | --- |
| 393×851 | v380 | **7** | 1.53 s |
| 800×360 | v380 | **18** | 1.21 s |

0 pageerror。秒开入口首屏 1.2–1.5 s，比 Pages 直连（2.4 s 级）快一半以上。
- fast 三件现役短链全 200，未到期：核心包 `6JKnrPGI0X`、人物包 `1QqvrXU68L`、帧键值 `fBsVgXlJlt`/`U0BVoCcTIV` 等 7 条抽测全 200。

### 新规矩
凡是发版（`BUILDNO` 变号），收尾固定多一步：**秒开短链重传**，并把「线上 fast.html / 本地 publish/fast.html / aka 秒开短链」三处版本串一起核对，缺一条不算收尾。旧链 `ahCS7EA6LA`（v375）记废，不再对外使用；它 200 但内容是旧站，比 404 更坑——404 一眼看出，旧内容看不出来。

---

## §56 v381：跨帧回归的 device_scale_factor 陷阱 + 真 DPR 下四处 3.6–4.2 px 压字

### 一、先纠正上一版的一个结论
§54 记的「1500/1526 帧 393 上 `布拉马普特拉河` 30 px 内无空位、保持隐藏」是**测量口径错**，不是页面缺陷：

| 设备像素比 | 1500 帧河名 | 1526 帧河名 |
| --- | --- | --- |
| dsf=1（旧 harness） | 6 | 6 |
| dsf=2 / dsf=3（真机 DPR） | **7** | **7** |

同一份代码、同一视口，只有 `device_scale_factor` 不同，`布拉马普特拉河` 就在隐/显之间翻。根因是它在 1500/1526 的自然位离 `蓝毗尼` 只有 4.0 px 净空，正好卡在 `hitOthers` 的 4 px 门槛上，DPR 改的是亚像素舍入 → 3.6 与 4.3 之差翻转判定。
真机（RMX5062 DPR≈2.75、绝大多数手机 2–3）看到的是 7 条，所以**不需要放宽位移上限**，原未决项作废。

### 二、真 DPR 下反而暴露出 4 处真压字
`tools/sweep_frames.py` 改成每个视口跑 dsf=1 与 dsf=3 两档后，dsf=3 档抖出（判据：竖叠 >3 px 且横缝 < −3 px）：

| 视口 | 帧 | 压字对 | 横缝 |
| --- | --- | --- | --- |
| 393 | 3300 / 2600 / 1947 | `不丹`(注记) × `加德满都`(站点) | −3.6 |
| 800 | 3300 | `巴基斯坦` × `克什米尔` | −3.7 |
| 800 | 600 / 320 | `呾叉始罗` × `盐岭` | −4.2 |

前三处此前在 dsf=1 档一次都没出现——**旧 harness 把所有 393 的 DPR 相关性缺陷都漏了**。

### 三、病根：`nudgeBox` 只给一档位移、横档失败就没后手
`nudgeBox` 算出 `dxp = (MIN_GAP - hgap) + 1` 后只试 `+dxp` 与 `−dxp` 两个落点。`不丹×加德满都` 需要挪 12.6 px，左右各撞上别的标签 → 两档全败 → 原样留着，横压 3.6 px 一压到底。而且横档失败后没有竖向兜底（v378 因为「斜阶梯」把竖向整条封了）。

### 四、改法（v381，两点）
1. **同向三档**：`dxp`、`dxp+2`、`dxp+4`，左右共 6 个候选，按位移绝对值升序试；位移上限仍按字高 1.4 倍。
2. **窄屏竖向兜底**：横向六档全败、且两框竖叠 ≥ 自身高 60%、且舞台宽 < 600 px（只放手机竖屏）时，追加 `±(竖叠+2)`、`±(竖叠+4)`，竖向位移上限 1.5×字高。限定窄屏是因为 800 宽上放开竖向当场变差：600 帧从 1 处涨到 3 处（`白匈奴×印度河` −3.1、`阿拉瓦利×纳尔默达河` −3.2），正是 v378 那条斜阶梯老路。

### 五、实测（本地 8974 与线上双测）
`tools/sweep_frames.py`（11 帧 × 双 DPR）：

| 档 | 压字 | 河名逐帧 |
| --- | --- | --- |
| 393 dsf=1 | 0 | 7 7 **6** 7 7 7 7 **6** 7 7 7 |
| 393 dsf=3 | **0** | 7×11 帧全 7 |
| 800 dsf=3 | 3300/600/320 各 1（−3.7 / −4.2，与改前一致，未变差） | 16 16 14 14 14 13 13 14 15 14 16 |

改前 / 改后同帧对照（`cmp381.py`，四口 × 3 帧）：393 dsf3 3300 由 `ov=1` 变 `ov=0`；393/800/844/1440 其余全部计数一致（政权名 14/16/8、站点 15/10/15、地理 4/5/4、河名 7），**没有为避让牺牲任何标签**。

线上（`?year=1600&lang=zh`，安卓 UA）：

| 视口 | build | 河名 | 重叠 | near | 河名最小高 | aka | 首屏到地图 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 393×851 | v381 | 7 | 0 | 1 | 12 px | 4/4 | 2.65 s |
| 800×360 | v381 | 15 | 0 | 1 | 10 px | 4/4 | 3.03 s |
| 844×390 | v381 | 16 | 0 | 3 | 10 px | 4/4 | 2.49 s |
| 1440×900 | v381 | 18 | 0 | 1 | 14 px | 3 | 5.59 s |

0 pageerror、0 个 4xx。

### 六、发布与短链
| 项 | 值 |
| --- | --- |
| `js/app.js` | `https://aka.doubaocdn.com/s/7Lzngsp6Xp?gz=1`（171 865 B，gz md5 `b53ca2fe9f752301f31c292bf404a39f`，解压后与 `publish/js/app.js` 同 md5 `d429f5964aa50d02df2b042d5a830526`） |
| 秒开入口 `fast.html` | `https://aka.doubaocdn.com/s/Jwl5dibPeT`（209 102 B，md5 `568272ccfb3e8018c402b34a6868796d`，与 `publish/fast.html` 一致，内嵌 4 处 `7Lzngsp6Xp`） |
| Pages | `1c10689`，首页 `v381` 且出现 `7Lzngsp6Xp`（第 3 次轮询命中，`sleep 18`） |
| 作废 | `F5kBGbIirr`（v380 app）、`q8lZKBgcmI`（v380 秒开）、`mw2YmFt50k`（本次先传的 fast.html，内嵌的是旧 app 链，未采用） |

### 七、工具口径升级
`tools/sweep_frames.py` 现在逐视口跑 `dsf=1` 与 `dsf=3` 两档，判据改为「两档都要 0 重叠」，河名条数按 dsf=3（真机档）判。**以后凡是标签避让类的改动，只在 dsf=1 跑回归等于没跑。**

### 八、v381 收口：六档 DPR 交叉回归（2026-12-31 11:12）
在本地站 `/tmp/lv380`（v381 产物，`__BUILD="v381"` 已核）把 `tools/sweep_frames.py` 的档位列表从 3 条补到 6 条：`(393,851,True,1/2/3)` + `(800,360,False,1/2/3)`，连跑两遍，逐帧判据不变（竖叠 >3 px 且横缝 < −3 px 记 1 处重叠）。

| 视口 | DPR | 第一遍重叠 | 第二遍重叠 | 河名条数（11 帧，年份 3200→1947） |
| --- | --- | --- | --- | --- |
| 393×851 | 1 | 0 | 0 | 7,7,6,7,7,7,7,6,7,7,7（1500/1526 为 6，历史遗留） |
| 393×851 | 2 | 0 | 0 | 全 11 帧 7 |
| 393×851 | 3 | 0 | 0 | 全 11 帧 7 |
| 800×360 | 1 | 600、320 各 1 | 600、320 各 1（另 1500 一过性 riv=7/ov=1） | 16,16,13,14,14,13,11,13,14,13,16 |
| 800×360 | 2 | 600、320 各 1 | 600、320 各 1 | 16,16,14,14,14,13,13,14,15,14,16 |
| 800×360 | 3 | 600、320 各 1 | 600、320 各 1 | 16,16,14,14,14,13,13,14,15,14,16 |

结论三条：
1. **393 三档全 0 重叠**，喉咙口（DPR2/3 真机档）河名 7 条齐；只有 dsf=1 的 1500/1526 帧仍为 6（v381 的 DPR 陷阱已知项，真机不复现）。
2. **800 三档重叠组完全一致**，只剩 `呾叉始罗×盐岭` 在 600/320 帧各 1 处（−4.2 px），属历版遗留、v381 前后逐帧对照未变差；`巴基斯坦×克什米尔`（3300 帧，−3.7 px）是边界抖动，两遍里出现 1 次、另 1 次干净。
3. 800 dsf=1 第二遍 `1500 帧 riv=7 / ov=1` 是测量抖动：单独复测该帧 dsf=1/2/3 各采样 1.2/2/3/4.5 s，`#gl-rivers .river-lbl` 可见 18 条、四档时间点完全恒定，无收敛问题。

工具口径再改一次：**`sweep_frames.py` 档位现为 6 条（393 与 800 各跑 dsf=1/2/3），判据仍是「每档都要 0 重叠」，河名条数以 dsf=3 为真机基准。**

**源码镜像同步**：`bash push_mirror.sh "v381-6档回归"` → 孤儿提交 `970abfbdaf05812e4c8cebcd6b071a38bc3c9696`（tree `330c15e0f49a5123856b1a2ab52d1f25cfeb2211`，171 文件 / 28 794 421 B / 27.5 MB），`src-mirror` 由 `4ae5b6a` 强推到 `970abfb`，`ls-remote` 回读一致。本轮到此 v381 三件 + 六档回归 + 指针登记 + 镜像全部闭合。

## 五十七、v382：把「只盯一个邻居」改成遍历全部近贴对，边界越界不再一票否决
### 1. 病根（800×360 遗留那 4.2 px）
六档回归里 800×360 的 600/320 帧一直挂着 `呾叉始罗`（站点）×`盐岭`（地理）一对：横压 4.2 px、竖叠 4.9 px。量几何才看清两件事：
- `呾叉始罗` 框 t=−3，而舞台 `#svg-stage-wrap` 顶边 t=44 —— 这标签本身就探出舞台外。`nudgeBox` 的边界判据是「碰一点就否决」，于是横向 6 个候选（±13.2/±15.2/±17.2）全部记为越界，竖向候选又因为 `vov=4.9 < bh*0.6`（宽扁窗不放开竖移）不进场，整对直接放弃。
- 即便放开竖向也没用：两框横压 4.2、竖叠 4.9，往下挪是把竖叠加大，只有一个方向能解，就是横向。所以「浅竖叠给竖向小位移」这条路是错的。
- 另外旧代码只挑「横缝最小」的那一个邻居试（`q0`），第二个邻居继续压着也不会再看。

### 2. 改法（`js/app.js`，只在 `nudgeBox` 里）
1. 把所有 `vo>3 && hg<8` 的邻居收成数组，按横缝升序逐个试，不再只试最坏那一个。
2. 边界判据从「越界即否决」改成「只否决让越界更严重的位移」：按 `outOf(box)` 计算四个边越界像素总量，新位置不得比原位多出 0.5 px 以上。
3. 保留 v381 的竖移规则（窄屏 + 竖叠 ≥ 自身高 60%），并新增「横向候选全被边界挡回时」才试竖向 4 档（≤ vov+4 px）。
4. 否决记录：先把「浅竖叠（vov≤6 且 bh≤16）就放开竖向」试过一版，393 dsf1 当场 0→3 处（3300/2600/1947）、800 dsf1 320 帧 1→3 处，已回退，别再用。

### 3. 六档回归（连跑，判据不变）
| 视口 | dsf | 改前重叠 | 改后重叠 | 河名条数 |
| --- | --- | --- | --- | --- |
| 393×851 | 1 | 0 | 0 | 7,7,6,7,7,7,7,6,7,7,7（1500/1526 仍是 6，历史项） |
| 393×851 | 2 / 3 | 0 | 0 | 全 11 帧 7 |
| 800×360 | 1 / 2 / 3 | 600、320 各 1，3300 抖动 0–1 | **全 0** | 16,16,14,14,14,13,13,14,15,14,16 |

逐帧可见数对照（10 帧 × 5 档，v381 vs v382）：只有 800 dsf3 的 1600 帧河名 14→**15**（多显一条且无重叠），其余全等 —— 没有为避让牺牲任何标签。

### 4. 发布与短链（v382）
| 项 | 值 |
| --- | --- |
| `js/app.js` | `https://aka.doubaocdn.com/s/a7rxinmH4x?gz=1`（171 987 B，gz md5 `f9f98b5ce7c71ff22d204013c123e6aa`，解压后 md5 `7e13d1f4b6b623ea9184555347bb61dd` = `publish/js/app.js`） |
| 秒开入口 | `https://aka.doubaocdn.com/s/SdMVP1yrNv`（209 102 B，md5 `05a92c9f2d426837400ecfcfd8fcf573`，内嵌 4 处 `a7rxinmH4x`） |
| Pages | `bc4d898`，首页 `v382`、3 处 `a7rxinmH4x`（第 3 次轮询命中，`sleep 18`） |
| 版本 | `BUILDNO="v382"`、`version.json={"build":"bharat382"}`、`sw.js` `bharat-v382-1`/`bharat-v382-mir` |
| 作废 | `7Lzngsp6Xp`（v381 app）、`Jwl5dibPeT`（v381 秒开） |

### 5. 线上四口（`year=1600`，DPR2；1440 用桌面 UA 643×？×DPR1）
| 视口 | 重叠 | 河名 | 政权/站点/地理 | 首屏 | pageerror |
| --- | --- | --- | --- | --- | --- |
| 393×851 | 0 | 7（最小高 12 px） | 14/15/4 | 6.06 s | 0 |
| 800×360 | 0 | 15 | 14/3/14 | 4.96 s | 0 |
| 844×390 | 0 | 16 | 14/3/14 | 4.96 s | 0 |
| 1440×900 | 0 | 18（最小高 14 px） | 14/24/22 | 6.26 s | 0 |

**坑（本轮新踩）**：首次量 393 与 1440 时两个口都用了 44 s、政权/站点数 0，控制台报 `Unexpected token 'u', "upstream c"...` —— aka 上游瞬时 5xx 返了一行纯文本，`fetch(...).json()` 直接抛。重测两个口都 4–6 s 正常。判据：**遇到「首屏 40 s+、标签数突然归零」先查 aka 短链本身（`curl -sL` 看是不是 HTML/纯文本而不是 gz），别当渲染回归。**

## 五十八、v382 四口 12 档回归：844×390 横屏新暴露 1–5 处 0.7–3.6 px 压字（本轮只登记，未改代码）

### 1. 为什么要扩到四口
v381/v382 的回归闸一直只有 **393×851 与 800×360** 两口 × dsf 1/2/3 共六档。线上四口里的另外两口（**844×390 横屏手机**、**1440×900 桌面**）从来没进过跨帧回归，等于「横屏」这一半诉求没有量测证据。本轮把 sweep 从六档扩到十二档。

### 2. 工具改动（本轮新增，可复现）
- `tools/sweep_frames.py`：第二个参数写 `all` 就多跑 844×390 / 1440×900 各 dsf=1/2/3（共 12 档）；不写仍是老六档，保证与 v381/v382 的数字可比。
- 新增 `tools/mk_regression_report.py`：把原始日志压成一张 markdown 表（ov 合计 / near 合计 / 逐帧 riv / 最小字高 / PASS-FAIL）。
- 产物：`docs/regression_v382_12tier.log`（原始逐帧 144 行）、`docs/回归_v382_四口12档.md`（汇总表 25 行）。

复现：`python3 tools/sweep_frames.py http://127.0.0.1:8975 all > docs/regression_v382_12tier.log`，再 `python3 tools/mk_regression_report.py docs/regression_v382_12tier.log v382`。

⚠️ 调试站重建坑（这轮又踩一次）：`/tmp/lv382` 原来是「v381 的 index.html + 换成 v382 的 app.js」，`__BUILD` 打印 `v381`，回归日志里 build 字段会骗人。正确做法是 `cp -r publish /tmp/lv382` 后把 `cdn.json` 里 5 条短链替换成本地相对路径，并确认 `index.html`/`fast.html` 里 `__BUILD = "v382"`、`js/app.js` md5 与 `publish/js/app.js` 一致。

### 3. 十二档结果（v382 线上同源，8975 本地站）
| 视口 | dsf | ov 合计 | near 合计 | riv 逐帧 | 最小字高 | 结论 |
| --- | --- | --- | --- | --- | --- | --- |
| 393×851 | 1 | 0 | 3 | 7,7,6,7,7,7,7,6,7,7,7 | 11 px | PASS（1500/1526 河名 6 是已知 DPR 项） |
| 393×851 | 2 / 3 | 0 | 3 / 3 | 全 11 帧 7 | 12 px | PASS |
| 800×360 | 1 | 0 | 6 | 16,16,13,14,14,13,11,13,14,13,16 | 10 px | PASS |
| 800×360 | 2 / 3 | 0 | 8 / 8 | 16,16,14,14,14,13,13,14,15,14,16 | 10 px | PASS |
| **844×390** | 1 | **4** | 10 | 17,17,16,14,15,13,17,16,16,16,17 | 10 px | **FAIL** [600, 320] |
| **844×390** | 2 / 3 | **5** / **5** | 10 / 11 | 15,15,15,14,15,13,16,15,16,16,15 | 10 px | **FAIL** [900, 600, 320] |
| 1440×900 | 1 | 1 | 5 | 18,18,18,18,18,16,17,18,18,18,18 | 14 px | FAIL [1206]（抖动，见 §5） |
| 1440×900 | 2 / 3 | 0 / 0 | 3 / 3 | 18,18,18,18,18,16,18,18,18,18,18 | 14 px | PASS（1600 河名 16 是历史项） |

### 4. 844×390 那几对到底是什么（三档 dsf 数值完全一致 → 是真布局，不是亚像素舍入）
| 帧 | 对 | 横压 | 竖叠 |
| --- | --- | --- | --- |
| 900 | `波罗王朝`（政权）×`桑奇`（站点） | −3.5 px | 20.0 px |
| 900 / 600 / 320 | `僧伽罗`×`哲罗`（政权×政权） | −0.7 px | 4.1 px |
| 600 | `恒河`×`亚穆纳河`（河名×河名） | −3.6 px | 7.9 px |
| 600 | `笈多王朝`×`桑奇`、`桑奇`×`多摩梨帝` | −3.5 / −3.4 px | 20.0 / 5.2 px |
| 320 | `多摩梨帝`×`默哈讷迪河`、`帕拉瓦`×`西高止`、`笈多王朝`×`昌巴尔河` | −3.3 / −1.2 / +1.0 px | 10 / 7.5 / 10 px |

判读：这些横压都在 **0.7–3.6 px**，刚好落在「http 判据（<−3 px 算重叠）踩线、而避让器 `declashLabelsNow` 的 `tol=6` 认为不算碰撞」这条缝里 —— 所以避让器根本没被触发，不是 v382 改坏，是 844 这一口从来没进过闸、也从来没调过 tol。`僧伽罗×哲罗` 三帧都在（−0.7 px、竖叠 4.1 px），属系统性，不是抖动。

### 5. 1440×900 dsf1 的 1206 帧那一处
首跑记 1 处 ov（`n>0`），随后单独复跑同帧同档得到 **0 对**（连 near 都没有）—— 与 `巴基斯坦×克什米尔` 同类，属边界抖动；dsf2/dsf3 两档干净。判据：横屏大视口的偶发单帧不要当回归失败，复跑再判。

### 6. 结论与下一步（本轮**未**改渲染逻辑）
- v382 把 393/800 六档清到 0 是成立的，本轮四口 12 档复核也确认这两口全 0。
- 新暴露的欠账只有 **844×390 横屏**：1–5 处 0.7–3.6 px 压字，集中在 `桑奇` 与政权标签、`僧伽罗/哲罗` 一对、`恒河/亚穆纳河`。
- 下一版（v383）可试的路径，二选一或并用：① 只对 landscape-phone 档把 `declashLabelsNow` 的 `tol` 从 6 降到 3；② 给「横压 ≤4 px 且竖叠 ≥4 px」的近贴对追加一档 ±2 px 微位移。任何一项都**必须先跑本轮的 12 档**确认 393/800 不被弄脏、riv 不掉，再走 v383 发布链（短链刷新 → cdn.json → 重建 fast → deploy_pages → 四口线上复核 → 登记）。
- 本轮按卡要求「别再改渲染逻辑，只做回归 + 登记」停在登记。

## 五十九、844×390 两条改法实测否决（v383e1 tol→3 / v383e2 微位移，均未上线）

§58 记的 844×390 那 1–5 处 0.7–3.6 px 压字，本轮按两个最自然的思路各做一版实测，都否决，线上仍是 v382（`js/app.js` md5 `7e13d1f4b6b623ea9184555347bb61dd`，`fast.html` md5 `05a92c9f2d426837400ecfcfd8fcf573`，`publish/index.html` 194858 B 全部复原）。

### 1. 实验一：`declashLabelsNow` 的 `tol` 6 → 3
| 档 | 逐帧 ov（合计） |
| --- | --- |
| 844 dsf1 | 1,1,0,0,2,2,2,0,0,2,1（**11**，基线 4） |
| 844 dsf3 | 1,1,0,0,1,2,1,0,0,2,1（**9**，基线 5） |
| 800 dsf1 | 2,2,1,0,3,1,1,1,1,0,2（**14**，基线 0） |
| 800 dsf3 | 2,2,1,1,4,0,2,0,0,0,0（**10**，基线 0） |
| 393 dsf1/dsf3 | 全 0（没伤到） |

一降 tol，一批原本不算撞的框进了第二趟挪位队列，844 那点版面挪不动就原地留着，反而多出重叠，并把 800 从 0 拖到 10–14。**否决** —— 与 §57 里「浅竖叠放开竖向」同一个失败模式。

### 2. 实验二：保留 tol=6，给 0.7–3.6 px 近贴对加「刚好挪到缝 2/4 px」的微位移
| 档 | 逐帧 ov（合计） |
| --- | --- |
| 844 dsf1 | 0,0,0,1,3,1,1,0,0,0,0（6，基线 4） |
| 844 dsf3 | 0,0,0,1,3,1,1,0,0,0,0（6，基线 5） |
| 800 dsf1 | 0,0,0,1,2,0,2,0,0,0,0（**5**，基线 0） |
| 800 dsf3 | 0,0,0,1,0,0,2,0,0,0,0（**3**，基线 0） |

有收益（844 的 3300/2600/1206/1526/1600/1707/1947 七帧变干净、600 从 3 降 2）但补了东墙漏西墙：**根本原因是第二趟放行门 `hitOthers(..., Math.max(0, tol − 2))` = 4 px，比 sweep 判据的 3 px 宽**，挪开 A 时压上 C 只要残留 ≤4 px 就算过，监考看不见、屏幕看得见。**否决**。

### 3. 结构性判断
844×390 的舞台是 `t=44…b=307`，只有 **263 px 高**，却要摆约 45 个可见标签（河名 13–17 条 + 政权 + 站点 + 地理）。这个密度下「全靠挪」无解，再往下只有两条：收门值（4→2）后再试微位移，或者换成「优先级复核对」——第二趟之后把仍 横压 >3 px 的对按 政权 > 地理 > 河名 > 站点 决定谁隐，用少一条标签换不留压叠。上之前必须先量「844 隐掉哪几条、riv 降到多少」并复跑 393/800。

详见 `docs/实验_844_v383否决记录.md`（含逐帧表、复现命令）。工具这轮补了第三个参数：`python3 tools/sweep_frames.py <base> - "844:1,3;393:1,3"` 只跑指定档，省时间。

---

## 六十、v383：第三趟「优先级复核对」——844×390 用 4 个标签换四口 12 档全 0

### 改法
在 `declashLabelsNow` 第二趟 `nudgeBox` 挪位之后加第三趟：凡仍 `横压 > 3 px 且竖叠 > 3 px` 的对（判据与 `tools/sweep_frames.py` 的 ov 口径对齐，不再用 `tol` 的 6/3），按优先级隐掉靠后那条。`PRI = [1, 4, 2, 3]` 对应四组选择器顺序 `#gl-labels`（政权）→ `#gl-sites`（站点）→ `#gl-phys`（地理）→ `#gl-rivers`（河名），数字小的留：**政权 > 地理 > 河名 > 站点**。隐掉的框同时把 `__ox/__oy` 归零、`__cl=1`，下一轮 `lblBaseReset` 走原路回位。

### 结果（`docs/regression_v383_12tier.log` / `docs/回归_v383_四口12档.md`）
| 档 | v382 ov | v383 ov |
| --- | --- | --- |
| 844×390 dsf1 | 4 | **0** |
| 844×390 dsf2 / dsf3 | 5 / 5 | **0 / 0** |
| 393×851 ×3 | 0 | 0 |
| 800×360 ×3 | 0 | 0 |
| 1440×900 dsf1（1206 帧抖动 1） | 1 | **0** |

合计 ov 15 → **0**，near 73 不变，12 档全 PASS。

### 代价（实测量化，先量后发）
844 dsf3 逐帧可见标签数与 v382 对照，11 帧共**多隐 4 个实例**：`桑奇`（900、600 帧）、`亚穆纳河`（600）、`多摩梨帝`（320）；没有「少隐」的。河名条数 844 dsf1 仅 600 帧 15→14，dsf2 完全不变，dsf3 1500 帧 16→15、600 帧 15→14。也就是拿 1–2 条河名换掉全部 0.7–3.6 px 压字。

### 为什么不先走「收门值」那条
§59 已把 `tol 6→3` 与 ±(2~4) px 微位移都实测否决；`hitOthers` 放行门 4 px > sweep 判据 3 px 是结构性缝，收门值到 2 px 仍要面对「44 个标签 / 263 px 高」的密度。优先级复核对是唯一「不增加挪位次数、只减少一条」的改法，且失败面可控（隐一条 vs 压一片）。

### 上线三处版本
`version.json=bharat383`、`BUILDNO=v383`、`sw.js CACHE=bharat-v383-1 / MIRC=bharat-v383-mir`；Pages 提交 `11326ec`、src-mirror `fdfa349`；`js/app.js` 短链 `https://aka.doubaocdn.com/s/5nUVC2hCXu?gz=1`（171 987 B→172 119 B，解压 md5 `9a1dca2a…`）、秒开短链 `https://aka.doubaocdn.com/s/hNFr3VPVCo`（209 102 B，md5 `0a7dcc86…`，内嵌 4 处 `5nUVC2hCXu`）。旧链 `a7rxinmH4x`（v382 app）、`SdMVP1yrNv`（v382 秒开）记废。

### 复现
```
python3 tools/sweep_frames.py http://127.0.0.1:8978 all
python3 tools/mk_regression_report.py docs/regression_v383_12tier.log v383 > docs/回归_v383_四口12档.md
```

---

## 六十一、393×851 dsf=1 河名 6 条定案：DPR1 阈值边界，不改代码（v383 线上实测）

`布拉马普特拉河` 与 `廷布` 在 DPR1 下竖叠 **4.06 px**（框高 11 px），越过 `hitOthers` 的 `tol*0.5 = 3 px` → 第一趟判撞车隐掉；DPR2/3 同一对竖叠 **1.93 px**（框高 12 px）→ 保留。差 2.13 px 全来自 11 vs 12 px 的框高舍入。dsf1 单档重复跑 3 次（1500/1526）稳定 6 条，跨轮次偶发 7 条 → 阈值边界抖动，不是缺字、不是裁切、不是渲染回归。**定案不改代码**：收 `tol` 即 §59 实验一被否决的路。

取证法（可复用）：先用 JS 把 `#gl-labels text / #gl-sites g.site-tag / #gl-phys text / #gl-rivers .river-lbl` 全强制 `visibility:visible`，再对目标标签算与全场的 `ov = min(right)-max(left)`、`vt = min(bottom)-max(top)`，排序取最近邻 —— 隐掉的标签在原状态下量不到真实像素缝。

见 `docs/393_dsf1_河名条数定案.md`。

---

## 六十二、v384：换帧后「避让整趟没跑」的残留压字，改成体检式补跑（2026-12-31）

v383 在 1440×900 上偶发整帧未避让：帧 1500、dsf=2 连跑 5 次，第 4 次可见标签 79 个（平时 78），
屏上直接留着 `盐岭×杰赫勒姆河 g −21.33`、`马尔瓦高原×艾哈迈达巴德 −31.31`、`纳尔默达河×摩腊婆苏丹国 −47.75`、
`萨特莱杰河×木尔坦 −7.85` 四处压字（判据同 sweep：`vt > 3` 且 `g < −3`）。1526 帧 dsf=2 也复现过 1/3 次。

根因：`declashLabelsNow()` 只在 `applyLabelScale()` 尾部与 `applyTransform()` 里调。换帧时标签异步重建，
那一刻若还带 `is-camera-moving`／`CAM_BUSY` 就只记 `LBL_DIRTY = 1` 等下一次 `applyTransform` 补；
而这一帧若 k 未变又无手势，`applyLabelScale` 走近路早退，两者交错就永久停在未避让状态。
桌面宽屏第二处异步：`window.__FONT_CSS__` 的 Noto Serif 样式表 `requestIdleCallback` 后才注入，字宽一变旧框全作废。

改法（`js/app.js`）：

- `declashResidualGuard()`：取四组可见标签的 `getBoundingClientRect()`，两两判 `vt > 3 && g < −3`；**只要有一对命中**才补跑一次 `declashLabelsNow()`，干净就返回。相机移动中／`CAM_BUSY` 只置 `LBL_DIRTY = 1`。
- 入场动画（`frameIn .30s`）带位移，动画中途量框会把正常标签判成压字 → 四层里有 `getAnimations()` 还在 running 就延后 260 ms 再看，不在动画中下判断。
- `scheduleDeclashGuard()` 在 `gotoFrame()` 末尾排 420 ms 与 1200 ms 两个时点；桌面网络字体 `<link>` 的 `load` 事件也排一次并把 `LB_SCALED_OK` 置 false。

验收数字：

- 1440×900 dsf=2，帧 1500 / 1526 / 1600 各连跑 8 次：**24/24 全 `ov = 0`**、可见标签恒 78（v383 同条件 5 次里 1 次 4 处压字）。
- 隐藏标签集合（1440 dsf=2，3300/1500/1600/1947 四帧，v383 vs v384 逐帧差集）：**多隐 0、少隐 0**；Android UA 下 1500/1526/1600 同样一模一样，河名恒 18 条。
- 四口 12 档 `sweep_frames.py all`：12 档 `BAD []`（ov 全 0），riv 与 v383 同档一致或更好（v383 有 1440 dsf1 1600 帧 16 条，v384 复得 18 条）。
- 1440 老账 `木尔坦 × 苏莱曼山`：1500 帧两条都不在 DOM；1526 帧横向净空 **2.61 px**（`ov −2.61`、`vt 13.46`）属 near，不压字，**销账**。

新增工具：`tools/near_pairs.py`（列某档可见标签的 ov/vt 对）、`tools/stress_residual.py`（同档同帧连跑 N 次查残留压字）。
文档：`docs/v384_避让残留体检.md`、`docs/1440_近贴对判读.md`、`docs/near_a_krishna.png` 等三张 dsf2 实拍。

本版短链：`js/app.js` → `kLEnLro28I?gz=1`（172 700 B，解压 md5 `309f674bc8f05d864c0e9041332d3aca`）；
秒开入口 → `YBEzU8zkVZ`（209 102 B，md5 `0d444e3e846b941251188c55dc4bd877`，内嵌 4 处 `kLEnLro28I`）。

---

## 六十三、第三趟「同优先级谁让位」定案：不改代码（2026-12-31）

v383 第三趟写的是 `const v = (a.pri > b.pri) ? a : b;`：不同权时数字大的让位，**同权时恒取 `b`**，
即「kept 里靠后（后渲染）的那条让位」。一直挂着的问题是这条要不要换成「保长名 / 保靠西」这类显式规则。

实测（v384dbg 调试构建，第三趟插一行 `window.__TIELOG.push(...)` 只记录不改行为；四口 12 档 × 11 帧 = **132 帧**）：
第三趟共裁决 **18 次**，其中同权 **3 次**，且全部是同一条对、同一个帧、分别在 dsf 1/2/3 ——
`844×390` 帧 600 的 `恒河(pri3) × 亚穆纳河(pri3)`，三次都**隐亚穆纳河、保恒河**。其余 121 帧零裁决。

稳定性：`844×390 dsf=3` 帧 600 连跑 8 次，四组隐藏文本集合 **distinct_sets = 1**（8/8 一致）；
生产构建 v384 同帧 3/3 一致。kept 顺序来自渲染顺序、渲染顺序来自数据文件顺序，与运行时状态和 DPR 无关，
所以「保先渲染」本身就是确定性的，之前担心的「换顺序就换人」在当前数据下不成立。

拟改方案实测否决：把同权分支改成「保名字更长」后（v385 调试构建），同一帧变成**隐恒河、留亚穆纳河**——
干流让给支流，读图价值更差；且在 1440×900 dsf=2 的 3300/1500/1600/1947 四帧上**多隐 0、少隐 0**，
没有任何其它收益。「保靠西」与现规则结果相同（恒河在西），多一层规则换不来差别，也不采。

定案：**不改代码，本条销账。** 生产仍是 v384，本次不发版；回滚后重建，`publish/js/app.js` md5 仍为
`309f674bc8f05d864c0e9041332d3aca`、`publish/fast.html` 仍为 `0d444e3e846b941251188c55dc4bd877`，
与线上字节一致（`curl -sL …/kLEnLro28I?gz=1 | gunzip | md5sum` 复核通过）。

新增工具：`tools/hidden_dump.py`（导某档某帧可见/隐藏标签集合，跨版本逐帧差集用）、
`tools/pri_tie_probe.py`（打印第三趟每次裁决，专看同权档；生产构建无钩子会返回 all=0，那不是「没裁决」）。
明细：`docs/844_同优先级裁决定案.md`、`docs/tie_ruling_12tier.log`（132 行 + `SUM all=18 tie=3`）。

---

## 六十四、v386：短链 503 把整帧丢掉 → 政权名/站点整片不见（3 次退避 + 同源兜底）

查「393 帧 1600 要不要放大才显名」时撞到另一类问题：393×851 冷启动连开 6 次，**2 次政权名与站点整片 0**，
等到 30 s 仍是 0（河名 7、地理 6 都在）。抓到的错误是 `HTTP503 data/snap/…` 加
`Unexpected token 'u', "upstream c"...` —— aka 短链偶发 503 时 body 是
`upstream connect error or disconnect/reset before headers`，不是 JSON。

根因：`getSnap()` 原来 `fetch(...).then(r=>r.json())`，一次失败就 `.catch` 抛掉整个 fid，无重试无兜底，
这一帧 `renderPolities`/`renderSites` 就整层空着。boot 侧同类隐患：`p.then(t=>{lsPut(BK,t);return JSON.parse(t)})`
拿到 503 文本也直接 parse，整页 boot 变空。

改法：`getSnap()` 最多 3 次退避重试（200/600/1000 ms，每次带不同 `&r=k` 绕坏缓存）→ 先判 `r.ok` 再
`JSON.parse(await r.text())` → 全失败取同源兜底 `./data/snap/<fid>.json?…&fb=1`（Pages 里本来就带 data/snap）；
boot 解析前验首字符 `/^\s*[{[]/`，不像 JSON 就丢缓存重竞速一次，`lsPut` 挪到验过之后。

验收：
- 注入 503 定点对比（只放行 `fb=1`）：v384 → pol 0 / sites 0（2/2）；v386 → pol 16 / sites 22（2/2）。
- 线上同样注 503：页面能加载的 2 次均 pol 16 / sites 22；另 2 次是 `index.html` 自己 503（Pages 传播期瞬态，与代码无关）。
- 四口 12 档：`docs/regression_v386_12tier.log` 144 行**全 `BAD []`**、ov 0；与 v384 比河名条数一致或更好（393 dsf3 5→7、844 dsf2 16→17）。
- 线上关键档：`docs/regression_v386_live.log` 37 行，1440 dsf1 / 393 dsf1 / 844 dsf3 均 `BAD []`，`build=v386`。
- 顺带销账：393×851 帧 1600 三档全为 14 个政权名（不丹 31.62 px、锡金 24.66 px、哲罗/潘地亚 31.62 px，全场最小 9.20 px、压字 0），1526 帧 16 个全显。

本版短链：`js/app.js` → `8jt18S8kRV?gz=1`（172 889 B，gz md5 `dd14b448…`、解压 `f2a35369…`）；
秒开入口 → `Io6VY7PV4u`（209 472 B，md5 `c68d49fa0af765f7f695906248583bd9`，内嵌 4 处 `8jt18S8kRV`）。
Pages `d4cfee7`、src-mirror `8f6f65f`。文档 `docs/v386_短链503兜底.md`。

坑：aka 503 是间歇的，跑一次通不算数，至少连开 6 次；Pages 部署后 30–60 s 内也可能 503，先分清是谁返回的。

## 六十五、v387：503 连续失败还丢整帧 → 保留上一帧 + 30 s 自恢复

v386 的「3 次退避 + 同源 fb=1 兜底」只挡住「重试一次就通」这类间歇 503。aka 连续 503（整页重载时尤其常见）时，
`getSnap` 最后一层仍是一条 `.catch`，这一帧政治层空着，且没有第二次机会，用户只能手动刷新。

v387 改三处：

1. `getSnap` 三层全失败**不再 throw**：`SNAP_FAIL++`、挂 `snapRecover(fid)`（间隔 1/2/4/8/15 s、总窗口 30 s，
   取到就 `snapCache.set` + 若 `curFrame === fid` 则 `gotoFrame(fid,{silent:true,keepPanel:true})` 原地重绘）、
   有 `SNAP_LAST` 返回旧的那份，否则返回 `snapStub` 空壳。
2. `gotoFrame` 地图段：`snapRes.__degraded && LAST_OK_SNAP` 时拿**上一帧那份快照**顶上，别把政治层清空；
   真数据到手才更新 `LAST_OK_SNAP`。同一份快照顺带写 `sessionStorage["bharat:lastok"]`（< 300 KB 才写），
   整页重载后能接回来，所以「503 也要有上一帧」跨重载成立。`window.__SNAPSTAT()` 暴露 `{fail, recover, recPending}`。
3. `build_publish.py` boot 链：`try { /^\s*[{[]/ 校验 + JSON.parse } catch { 清 BK 再 rethrow → raceBoot }`，
   `lsPut(BK, t)` 挪到 parse 成功之后（坏文本既不解析也不落档）。

验收（393×851 dsf1、帧 1500，注入体为 aka 真实 503 文本 `upstream connect error or disconnect/reset before headers`）：

| 场景 | 政权名 | 站点 | 地理 | 河名 | 右栏 | 恢复 |
| --- | --- | --- | --- | --- | --- | --- |
| 正常 | 16 | 22 | 6 | 7 | 有 | — |
| 本地整页重载 + 全 503（含 fb=1） | **16** | 12 | 6 | 7 | 有 | 放通 5 s → 16/23 |
| 线上 Pages 整页重载 + 全 503 | **16** | 12 | 6 | 7 | 有 | 放通 10 s → 16/23 |
| 冷启动首帧 + 全 503（无上一帧） | 0 | 12 | 6 | 7 | 有 | 放通 1–8 s → 16/22 |
| 基线 v384（同注入） | 0 | 0 | 6 | 7 | — | 不恢复 |

`pageerror` 全程 0；30 s 窗口内 100% 恢复。已知残留：降级期间站点只画 boot 自带的 12 个，恢复后回 22–23。
四口 12 档：`docs/regression_v387_12tier.log` 144 行、12 个 `BAD []` 全空、132 帧 `ov` 全 0；个别档 `riv` 与 v386 日志差 1–2 属同版自抖（同一 v387 连跑两次，帧 1500 `riv` 18/16、`rmh` 14/19），不按条数回滚。

本版短链：`js/app.js` → `jguk4YkjY9?gz=1`（173 122 B，gz md5 `5cc1662b…`、解压 `50bfb8fe…`）；
秒开入口 → `Y7aK2wedUu`（209 771 B，md5 `a53d78632c66f612fad0c02377f4fc9f`，内嵌 4 处 `jguk4YkjY9`）。
Pages `379dca4`、src-mirror `c25819f`。文档 `docs/v387_503保留上一帧.md`。

注入自证脚本已入库 `tools/inject503.py`（`<base> [次数] [--warm]`，拦 `**/data/snap/*.json*` 含 fb=1），
日志 `docs/v387_inject.log` 40 行：本地 cold 2/2 PASS、本地 warm 2/2 PASS（重载后 pol 仍 16）、线上 cold 2/2 PASS、线上 warm 1/1 PASS（9 s 恢复）。

坑：秒开入口 `fast.html` 用内联包、不发 `data/snap` 请求，拿它做 503 注入测不出 `getSnap`，必须用 Pages 的 `index.html`；
注入必须连 `fb=1` 一起打，只打 CDN 那层等于没测到兜底。
