#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""一周 35 条 aka 短链的存活体检（比 health_check.sh 的 3 个入口广）。

aka 短链约 7 天到期，5 条 cdn + 1 条核心 tar + 28 条帧快照死了页面不报错、只是慢到 47 s，
所以要在「到期前一天」就能看出来，而不是等用户反馈打不开。

用法:
  python3 tools/link_check.py [--fast-url URL] [--only PATH_SUBSTR] [--jobs 8]
                             [--timeout 25] [--quiet]
  python3 tools/link_check.py --url https://aka.doubaocdn.com/s/XXX   # 单链自测用

退出码: 0 全活 / 1 有死链或非 200 / 2 配置文件缺失
判据:
  - http==200 且 body 不是 403/404 错误页；aka 先 302 后 200（必须跟随重定向）
  - 文本类配置的链（app.js/boot.json/帧 json）要判首字节像不像 JSON/JS，防 503 纯文本假 200
  - 二进制（tar/jpg/webp）只判 200 + 字节数 > 1 KB
坑:
  - 不带 -L/不跟随重定向只拿到 302 的 13 B body，会假通过
  - aka 不支持 HEAD，本脚本一律 GET
  - 偶发 5xx 是上游抖动，--retry 2 次退避后再判死
"""
import argparse
import json
import os
import sys
import threading
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAD_CODES = {403, 404, 410, 451}
TEXT_HINT = (".js", ".json", "/s/")  # 见下：按文件名判是否该像文本


def load_targets(fast_url=None):
    t = []
    with open(os.path.join(ROOT, "cdn.json"), encoding="utf-8") as f:
        for k, v in json.load(f).items():
            t.append((k, v, k.endswith((".js", ".json"))))
    with open(os.path.join(ROOT, "fast-bundle.json"), encoding="utf-8") as f:
        t.append(("fast-bundle(tar)", json.load(f)["url"], False))
    with open(os.path.join(ROOT, "fast-frames.json"), encoding="utf-8") as f:
        for k, v in json.load(f).items():
            t.append((k, v, True))
    if fast_url:
        t.append(("fast.html", fast_url, False))
    return t


def fetch(url, timeout=25, retries=2):
    last = None
    for i in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 link_check"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                body = r.read()
                return r.status, r.geturl(), len(body), body
        except urllib.error.HTTPError as e:
            body = e.read() if hasattr(e, "read") else b""
            last = (e.code, url, len(body), body)
            if e.code not in (500, 502, 503):
                return last
        except Exception as e:
            last = (0, url, 0, str(e).encode())
        if i < retries:
            import time
            time.sleep(0.8 * (i + 1))
    return last


def gunzip_bytes(body):
    import gzip
    try:
        return gzip.decompress(body)
    except Exception:
        return None


def judge(name, url, want_text):
    code, final, n, body = fetch(url)
    note = ""
    ok = code == 200 and n > 1024
    if code in BAD_CODES:
        note = "EXPIRED"
    elif b"upstream connect error" in body[:120].lower() or b"<html" in body[:20].lower():
        ok, note = False, "ERRORPAGE"
    else:
        payload = body
        if "gz=1" in url or body[:2] == b"\x1f\x8b":
            raw = gunzip_bytes(body)
            if raw is None:
                ok, note = False, "GUNZIP-FAIL"
            else:
                payload = raw
                note = "gz->%dB" % len(raw)
        if want_text and ok and payload.lstrip()[:1] not in (
                b"{", b"[", b"(", b"v", b"c", b"!", b"w", b"/", b"f"):
            ok, note = False, "NOT-TEXT"
        # 有本地同名产物就比 md5（强判据，防 503 纯文本/截断包假通过）
        lp = os.path.join(ROOT, "publish", name)
        if ok and name in ("js/app.js", "data/boot.json") and os.path.exists(lp):
            import hashlib
            if hashlib.md5(open(lp, "rb").read()).hexdigest() != hashlib.md5(payload).hexdigest():
                ok, note = False, "MD5-MISMATCH"
            else:
                note = (note + " " if note else "") + "md5=local"
    return (name, code, n, ok, note, final)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fast-url", default=None)
    ap.add_argument("--only", default=None)
    ap.add_argument("--url", default=None)
    ap.add_argument("--jobs", type=int, default=8)
    ap.add_argument("--timeout", type=int, default=25)
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()

    if a.url:
        name, code, n, ok, note, final = judge("single", a.url, False)
        print("%s %s http=%s bytes=%d %s" % ("OK" if ok else "FAIL", name, code, n, note))
        print("RESULT %s total=1 ok=%d bad=%d" % ("PASS" if ok else "FAIL", int(ok), int(not ok)))
        return 0 if ok else 1

    for f in ("cdn.json", "fast-bundle.json", "fast-frames.json"):
        if not os.path.exists(os.path.join(ROOT, f)):
            print("MISSING %s" % f)
            return 2
    targets = load_targets(a.fast_url)
    if a.only:
        targets = [t for t in targets if a.only in t[0]]

    rows = []
    lock = threading.Lock()

    def work(t):
        r = judge(*t)
        with lock:
            rows.append(r)

    with ThreadPoolExecutor(max_workers=a.jobs) as ex:
        list(ex.map(work, targets))

    rows.sort()
    bad = [r for r in rows if not r[3]]
    for name, code, n, ok, note, final in rows:
        if a.quiet and ok:
            continue
        print("%-34s %s http=%-4s bytes=%-9d %s" % (name[:34], "OK  " if ok else "FAIL", code, n, note))
    exp = sorted({r[1] for r in bad})
    print("SUM total=%d ok=%d bad=%d codes_bad=%s"
          % (len(rows), len(rows) - len(bad), len(bad), exp))
    print("RESULT %s" % ("PASS" if not bad else "FAIL"))
    return 0 if not bad else 1


if __name__ == "__main__":
    sys.exit(main())
