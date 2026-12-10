# 五天竺图谱 · Five Indias Atlas

印度次大陆历史地图年表（前 2600 — 1947），与「大和物語」日本令制国图同一套版式与引擎：
顶部细字标 + 朱印、左上米砂图例卡、右侧断代说明与事件年表、底部整幅比例色带 + 年滑块、地形晕渲底图。

- 14 断代 / 28 帧；英文 / 简体中文两套文案（`zh`、`en`），无其他语种
- 51 个历史大区为最小着色单元，同一帧内一个大区只归一势力 —— 不存在国界重叠、飞地、界线穿插
- 统一王朝单一色块；割据时期按势力分色；着色深浅与面积**不**表示控制强度

## 本地运行

```bash
cd bharat-site
python3 -m http.server 8811
# 打开 http://127.0.0.1:8811/
```

支持参数：

| 参数 | 作用 |
| --- | --- |
| `?f=<frameId>` | 直接落到某一帧，如 `?f=f_mughal_1700` |
| `?year=<年份>` | 按年份取最近帧，负数表示公元前 |
| `?lang=en` | 英文界面（也可在顶栏切换，记入 localStorage） |
| `?dbg=1` | 把未归属区（void）画成品红，检查大区归属用 |

## 目录

```
bharat-site/
  index.html          页面骨架（SVG 地图、图例、右栏、年表、凡例层）
  css/style.css       全站样式，900px 断点转移动端底部抽屉
  js/app.js           引擎：墨卡托投影、路径生成、按帧取数、年表、搜索、缩放、中英切换
  data/stages.json    断代 / 帧 / 事件 / 势力索引（约 53 KB）
  data/land.json      陆块轮廓（约 540 KB）
  data/snap/*.json    28 帧势力多边形，单帧约 400 KB
  assets/relief.jpg   2400×2000 地形晕渲（AWS Terrain Tiles z6，x40–51 / y23–32 共 96 块，橄榄-砂-褐分层 + 315°/45° hillshade）
```

数据管线在上级目录 `build_bharat/`：

```bash
python3 build_regions.py     # GADM 4.1 → 51 历史大区（regions.geojson）
python3 build_site_data.py   # 大区 + 帧定义 → data/stages.json、data/snap/*.json
```

改某一帧的势力归属：编辑 `data_frames.py` 里对应帧的 `{"势力": ["大区", ...]}`，再重跑
`build_site_data.py`。脚本内置校验，同一帧内一个大区归两家会直接报错并指出冲突项。

## 数据来源与口径

- 行政底图：GADM 4.1（印度到县 676 个，巴基斯坦 / 孟加拉 / 尼泊尔 / 斯里兰卡 / 阿富汗 / 不丹到省），
  经 shapely 归并、简化；争议区（GID_0 以 Z 开头）按 NAME_1 归属判给 IND / PAK
- 地形：AWS Terrain Tiles（terrarium 编码），hillshade 315°/45°
- 年代与事件：据《政事论》《大唐西域记》《印度史》及维基百科年表校订
- 边界性质：古代王朝无现代国界，本图以大区整块着色表示「势力所及」，河间、丛林、边地往往只是羁縻或朝贡

## 已知限制

- 年表为线性刻度， medieval 之后的断代挤在右侧约 20% 宽度内，窄段标签会隐藏
- 小国（十六大国、德干诸邦）在默认缩放下只能显示都城点，需放大才见国名
- 移动端图例卡占屏约 42%，地图视口已上移 10% 规避底部抽屉
- 附属页（story / about 单页）、图层菜单、全图/视野切换、缓存哨兵（version.json / SW）尚未拆分，凡例目前是弹层
- 海岸一线因 GADM 县级单元未铺到海岸线，约有 5–10 km 宽的数据缝隙，现以地形本色呈现，不做补齐

## 结构（v2 重皮后）

```
bharat-site/
  index.html            主图：顶栏 / 浮层搜索 / 图例卡 / SVG 地图 / 右栏编年 / 底部年表
  about.html            使用说明与凡例（独立页）
  story.html            制作笔记（独立页）
  css/style.css         全站样式，900px 断点转底部抽屉
  js/app.js             引擎
  manifest.webmanifest  PWA 清单
  sw.js / version.json  缓存哨兵（外壳缓存，帧数据网络优先）
  assets/icons/         朱印图标
  build_publish.py      打包单文件发布版 → publish/（数据内联，供 doubao-html 发布）
```

## 与原项目的对齐

版式、色板、间距全部取自「大和物語」原站（`nihon-map` 之 `css/style.css` :root 变量与 50px 顶栏 / 236px 图例卡 /
344px 右栏 / 64px 年表），未逐行克隆其打包体（`n29_app.js` 1.8 MB、大量和乐、俳句、家系等日文专属模块），
而是沿用同一套设计语言与数据契约（帧 + 势力 + 大区 + 事件）另建数据层。

已对齐：顶栏细字标与朱印、左上图例卡（断代名 / 帧名 / 年份 / 色块行 / 旁注）、右栏断代说明与事件条（年份方框）、
底部比例色带 + 朱砂游标 + 播放钮、整幅地形晕渲、米纸薄纱、移动端 900px 断点转底部抽屉。

已补：浮层搜索（地图左上）、图例卡 2 列 / 断代期次 / 收起、右侧「都 · 座城」行、右缘「全图」收栏、右下复位视图 + 比例尺、
年表倍速钮、悬停年份气泡、右侧年份步进、图层开关（势力 / 国名 / 都城 / 地形 / 经纬网）、引导层、独立说明页与制作笔记、PWA 清单与缓存哨兵。

未对齐：原站的俳句、雅乐、家系、四十七国等日文专属模块不做；图层菜单未做「差异对比」。

## 内容规模

| 门类 | 数量 | 数据文件 |
| --- | --- | --- |
| 断代 / 帧 | 14 / 28 | `data/stages.json` |
| 历史大区 | 51 | `data/regions.json`、`data/snap/*.json` |
| 人物 / 行迹 | 577 / 1323 | `data/persons.json`、`data/person-bio.json` |
| 政权志 | 52 家 92 条 | `data/polity-notes.json` |
| 史事 | 356 | `data/events-extra.json` |
| 引文 | 130 | `data/quotations.json` |
| 诗文 / 大区题咏 | 38 / 51 | `data/poems.json`、`data/region-poems.json` |
| 地名志 | 219 | `data/gazetteer.json` |
| 关隘 / 海港 / 寺塔 / 城堡 | 23 / 22 / 26 / 20 | `passes` / `ports` / `temples` / `forts` |
| 战役 / 驿路 / 民变 | 20 / 14 / 12 | `battles` / `routes` / `revolts` |
| 同年中国 | 14 断代 71 条 | `data/china-era.json` |

页面入口：浮层搜索（人物、政权、地名、诗文、史事一律可检索直达）、右栏编年、⋯ 菜单九类专志、底部年表播放、
右缘全景与复位视图、寻址小测三式（寻址 / 排年代 / 接句）。

## 仓库与上线

- 源码：<https://github.com/Jk150531/bharat-map>（GPL-3.0）
- 线上：<https://jk150531.github.io/bharat-map/>（GitHub Pages，`main` 分支根目录）
- 发布版：`publish/index.html` 为单文件内联产物（约 7.9 MB），另有豆包 HTML 应用通道，二者内容同源

推送方式：`git push origin master:main`（本地分支 `master`，远端默认 `main`）；Pages 首次启用后随 `main` 自动重建，
缓存哨兵由 `sw.js` 与 `version.json` 承担，改版本号即可让老访客取新壳。
