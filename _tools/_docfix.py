import io, re, sys

p = "刷新CDN说明.md"
s = open(p, encoding="utf-8").read()

s = s.replace(
    "| CDN 入口页 | `publish/fast.html` | 构建时自动生成，见第三节 |",
    "| 人物库 | `/tmp/bio.tar`（256 个 `bio-*.json`，109 MB，**不压缩**） | 一个短链 + 一份偏移表，浏览器按 `Range: bytes=起-止` 只取那一个文件，实测 100–330 ms |\n"
    "| CDN 入口页 | `publish/fast.html` | 构建时自动生成，见第三节 |",
)

section = """## 三、人物库（bio.tar + 偏移表）

人物不要切成 256 个短链，也不要压——压了就没法按字节范围取。做法是打一个**不压缩的 tar**，
浏览器发 `Range: bytes=起点-终点`，只下那一个约 435 KB 的文件（CDN 返回 206，跨域可用）。

```bash
cd publish && python3 _tools/pack_bio.py
```

脚本做两件事：把 `data/bio-*.json` 按序号打进 `/tmp/bio.tar`，同时把每个文件的
`[内容起点, 长度]` 写进项目根 `bios-index.json`。上传 `/tmp/bio.tar` 后把短链写进
`fast-bios.json` 的 `url`；`bios-index.json` 由 `make_fast.py` 直接嵌进 `fast.html`（约 9 KB）。
人物数据没变也要重传——短链 7 天过期。

## 四、fast.html 是什么"""

s = s.replace("## 三、fast.html 是什么", section)
s = s.replace("## 四、验收", "## 五、验收").replace("## 五、兜底", "## 六、兜底")
open(p, "w", encoding="utf-8").write(s)
print("doc ok", len(s))
