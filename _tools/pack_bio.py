#!/usr/bin/env python3
# 把 publish/data/bio-*.json 打成一个不压缩的 tar（/tmp/bio.tar），
# 同时算好「内容起点 + 长度」写进项目根 bios-index.json。
# 浏览器端（fast.html 补丁）按 Range: bytes=起-止 只取需要的那一个文件。
import json, os, tarfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "publish", "data")
OUT = "/tmp/bio.tar"

names = sorted([f for f in os.listdir(DATA) if f.startswith("bio-")],
               key=lambda s: int(s.split("-")[1].split(".")[0]))
idx = {}
with tarfile.open(OUT, "w", format=tarfile.USTAR_FORMAT) as t:
    for f in names:
        info = t.gettarinfo(os.path.join(DATA, f), arcname="data/" + f)
        off = t.offset
        with open(os.path.join(DATA, f), "rb") as fh:
            t.addfile(info, fh)
        idx["data/" + f] = [off + 512, info.size]      # 512 字节 tar 头之后是内容

json.dump(idx, open(os.path.join(ROOT, "bios-index.json"), "w"), separators=(",", ":"))
print("%d 个文件 → %s, %.0f MB；索引 %d KB"
      % (len(idx), OUT, os.path.getsize(OUT) / 1048576,
         os.path.getsize(os.path.join(ROOT, "bios-index.json")) / 1024))
