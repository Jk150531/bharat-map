#!/usr/bin/env python3
"""把一批新短链回填到 fast 入口配置，省掉每周手抄 30 条 id。

用法：
  1) 先打核心包：cd publish && tar czf /tmp/core_x.tar.gz data/regions.json data/rivers.json \
       data/land-far.json data/paleo.json data/physgeo.json data/site-coords.json \
       data/polity-colors.json data/figures.json $(ls data/evx-*.json)
  2) FileBatchUpload 一次传 /tmp/core_x.tar.gz + publish/data/snap/*.json（29 个）
  3) 把 path<TAB>url 写进 /tmp/fast_urls.txt（顺序随意，脚本按 path 对位）
  4) python3 refresh_fast.py /tmp/fast_urls.txt && python3 build_publish.py
     && python3 make_fast.py && cp sw.js version.json manifest.webmanifest publish/
  5) 上传 publish/fast.html（原始 text/html，不压缩），得到新秒开入口短链
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SNAP = os.path.join(ROOT, "publish", "data", "snap")


def norm(path):
    """把绝对路径/相对路径统一成 data/... 键。"""
    p = path.replace("\\", "/")
    for pre in ("/home/user/Doubao/chats/38459493251114242/bharat-site/publish/",):
        if p.startswith(pre):
            p = p[len(pre):]
    if p.startswith("publish/"):
        p = p[7:]
    if p.startswith("/tmp/"):
        return "BUNDLE"
    return p


def main(txt):
    rows = []
    for line in open(txt, encoding="utf-8"):
        line = line.strip()
        if not line or "\t" not in line:
            continue
        path, url = line.split("\t", 1)
        rows.append((norm(path.strip()), url.strip()))
    got = dict(rows)
    bundle = got.pop("BUNDLE", None)
    if not bundle:
        sys.exit("缺核心包短链（path 为 /tmp/…tar.gz 的那行）")
    want = {"data/snap/" + f for f in os.listdir(SNAP)}
    if set(got) != want:
        sys.exit("快照不齐：缺 %s，多 %s" % (sorted(want - set(got))[:3], sorted(set(got) - want)[:3]))
    json.dump({"url": bundle}, open(os.path.join(ROOT, "fast-bundle.json"), "w"))
    json.dump({k: got[k] for k in sorted(got)}, open(os.path.join(ROOT, "fast-frames.json"), "w"),
              ensure_ascii=False, indent=1)
    print("bundle %s" % bundle.split("/s/")[-1])
    print("frames %d 条已写" % len(got))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/fast_urls.txt")
