# 五天竺图谱 · Five Indias Atlas

印度次大陆历史地图年表（前 2600 — 1947），与「大和物語」日本令制国图同一套版式与引擎：
顶部细字标 + 朱印、左上米砂图例卡、右侧断代说明与事件年表、底部整幅比例色带 + 年滑块、地形晕渲底图。

- 14 断代 / 28 帧；中英双语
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
  assets/relief.jpg   1800² 地形晕渲（AWS Terrain Tiles z6 拼接 + 高程分层配色）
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
- 附属页（story / about 单页）尚未拆分，凡例目前是弹层

## 上线

本机 curl 到 github.com 已通（200），只差凭证。拿到个人令牌后：

```bash
cd bharat-site
GITHUB_TOKEN=ghp_xxx python3 _tools/push_api.py Jk150531/bharat-site
```

脚本走 REST API 逐文件建 blob / tree / commit，并自动开启 Pages，绕开 git 协议被重置的问题。
