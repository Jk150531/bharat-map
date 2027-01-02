#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""发版前置一致性体检（v39N 刷链前必跑一遍）。

只做「静态一致性 + 产物新鲜度 + 短链到期」三类检查，不联网铺 Pages、不改任何文件。
发版前跑它，能把「改版号漏了一处」「自检页没从 docs 拷到 publish」「源比产物新需重建」
这三类以前踩过的坑，在动手刷链之前一次挑出来。

用法：
  /opt/python3.12/bin/python3 tools/preflight_release.py
  /opt/python3.12/bin/python3 tools/preflight_release.py --no-expiry --out docs/xxx.md

退出码：0 全 PASS（可以有 WARN）；3 有 FAIL。
"""
import argparse
import gzip
import hashlib
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def p(*a):
    return os.path.join(ROOT, *a)


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def size(path):
    return os.path.getsize(path)


def mtime(path):
    import time
    return time.strftime("%m-%d %H:%M", time.localtime(os.path.getmtime(path)))


ROWS = []


def rec(name, ok, detail, lvl="FAIL"):
    """ok=True 记 PASS；False 记 lvl（FAIL 或 WARN）。"""
    ROWS.append((name, "PASS" if ok else lvl, detail))
    return ok


def check_buildno():
    src = open(p("build_publish.py"), encoding="utf-8").read()
    m = re.search(r'^BUILDNO\s*=\s*"(v(\d+))"', src, re.M)
    if not m:
        return rec("版本号 4 处一致", False, "build_publish.py 里抓不到 BUILDNO")
    build, num = m.group(1), m.group(2)
    ver = json.load(open(p("version.json"), encoding="utf-8"))
    sw = open(p("sw.js"), encoding="utf-8").read()
    chk = {
        "build_publish.py BUILDNO": num,  # 归一成纯数字，避免 "v393" vs "393" 假红
        "version.json build": ver.get("build", ""),
        "sw.js CACHE": (re.search(r'const CACHE = "bharat-v(\d+)-1"', sw) or [None, ""])[1] if re.search(r'const CACHE = "bharat-v(\d+)-1"', sw) else "",
        "sw.js MIRC": (re.search(r'const MIRC = "bharat-v(\d+)-mir"', sw) or [None, ""])[1] if re.search(r'const MIRC = "bharat-v(\d+)-mir"', sw) else "",
    }
    idx = open(p("publish", "index.html"), encoding="utf-8").read()
    bs = sorted(set(re.findall(r"[?&]b=v(\d+)", idx)))
    chk["publish/index.html ?b="] = ",".join(bs)
    want = {"build_publish.py BUILDNO": num,
            "version.json build": "bharat" + num,
            "sw.js CACHE": num,
            "sw.js MIRC": num,
            "publish/index.html ?b=": num}
    bad = [k for k in want if chk.get(k) != want[k]]
    detail = " ".join("%s=%s" % (k.split()[0], v) for k, v in chk.items())
    if bad:
        detail += " ｜ 不一致: " + ", ".join(bad)
    return rec("版本号 5 处一致（%s）" % build, not bad, detail)


def check_cdn_keys():
    cdn = json.load(open(p("cdn.json"), encoding="utf-8"))
    need = ["js/app.js", "data/boot.json", "assets/relief-m.jpg",
            "assets/relief.jpg", "assets/relief-m.webp"]
    miss_key = [k for k in need if k not in cdn]
    # 本地件判定要分两类：源码树件（js/app.js 在源目录）+ 构建产物件（data/boot.json 只在
    # publish/ 下由 build_publish.py 生成），任一命中即算有，否则会天天假红。
    def local_of(k):
        for cand in (p("publish", k), p(k)):
            if os.path.exists(cand):
                return cand
        return None
    miss_file = [k for k in cdn if not local_of(k)]
    not_aka = [k for k, v in cdn.items() if "aka.doubaocdn.com/s/" not in v]
    ok = not (miss_key or miss_file or not_aka)
    detail = "keys=%d 缺键=%s 本地缺文件=%s 非 aka=%s" % (
        len(cdn), miss_key or "0", miss_file or "0", not_aka or "0")
    if not rec("cdn.json 5 键齐全 + 本地有件 + 全是 aka 短链", ok, detail):
        return False
    # app.js 容量口径自证：源 vs terser 产物 vs gz
    a_src, a_pub, a_gz = p("js/app.js"), p("publish/js/app.js"), p("publish/js/app.js.gz")
    d = "源 %dB | terser %dB | gz %dB" % (size(a_src), size(a_pub), size(a_gz))
    rec("js 三件容量口径（源/terser/gz）", True, d)
    return True


def check_gz_consistency():
    a_pub, a_gz = p("publish/js/app.js"), p("publish/js/app.js.gz")
    raw = open(a_pub, "rb").read()
    try:
        dec = gzip.decompress(open(a_gz, "rb").read())
    except Exception as e:  # noqa: BLE001
        return rec("publish/js/app.js.gz 与 app.js 一致", False, "gunzip 失败: %r" % (e,))
    ok = dec == raw
    return rec("publish/js/app.js.gz 与 app.js 一致", ok,
               "gz 解出 %dB / app.js %dB，%s" % (len(dec), len(raw), "逐字节同" if ok else "不同（需重建 gz）"))


def check_freshness():
    src, pub = p("js", "app.js"), p("publish", "js", "app.js")
    newer = os.path.getmtime(src) > os.path.getmtime(pub) + 1
    return rec("产物不比源旧（否则需重建）", not newer,
               "源 %s(%dB) vs terser %s(%dB)" % (mtime(src), size(src), mtime(pub), size(pub)),
               lvl="WARN")


def check_selfcheck_copy():
    a, b = p("docs", "selfcheck.html"), p("publish", "selfcheck.html")
    if not os.path.exists(a):
        return rec("自检页 docs≡publish", False, "docs/selfcheck.html 不存在")
    if not os.path.exists(b):
        return rec("自检页 docs≡publish", False, "publish/selfcheck.html 不存在（deploy 只铺 publish/）")
    ok = md5(a) == md5(b)
    return rec("自检页 docs≡publish", ok,
               "%dB md5=%s / %s" % (size(a), md5(a)[:12], "同" if ok else "不同（需 cp docs→publish）"))


def check_expiry(timeout=90):
    try:
        out = subprocess.run([sys.executable, p("tools", "cdn_expiry.py")],
                             capture_output=True, text=True, timeout=timeout, cwd=ROOT).stdout
    except Exception as e:  # noqa: BLE001
        return rec("短链到期体检", False, "cdn_expiry 跑失败: %r" % (e,), lvl="WARN")
    m = re.search(r"SUM links=(\d+) warn=(\d+) expired=(\d+) min_left=(\d+)", out)
    if not m:
        return rec("短链到期体检", False, "抓不到 SUM 行", lvl="WARN")
    links, warn, exp, minleft = map(int, m.groups())
    ok = warn == 0 and exp == 0 and minleft >= 2
    return rec("短链到期体检（min_left>=2）", ok,
               "links=%d warn=%d expired=%d min_left=%d" % (links, warn, exp, minleft))


def check_rollback_snapshot():
    """发版前必须有一份「同版 + 关键件字节与本轮一致」的回滚快照。

    为什么卡这个：快照必须在**改版号之前**打下来。没有它，finish 一写 cdn.json 就是
    半升版、无退路。实测 2027-01-02 时最近快照还停在 v391（v392/v393 都是在无快照
    状态下发的），所以这条一直是假绿。

    判据只用「BUILDNO 同 + publish 三件字节同」，**不比 HEAD**：HEAD 每次提交都会前进，
    只改工具/文档的提交不改变可发布物；用 HEAD 卡会在发版日把闸一路卡死（实测把
    refresh_run.sh 接进链后 HEAD 从 c5fd373 走到 d2b4b3a，快照其实还是有效退路，
    却被旧判据判红）。HEAD 只作 INFO 打印。
    """
    root = os.environ.get("SNAP_ROOT", "/home/user/bharat_snap")
    if not os.path.isdir(root):
        return rec("发版前回滚快照（同版 + 关键件字节对齐）", False, "快照根不存在: %s" % root)

    with open(p("build_publish.py"), encoding="utf-8") as f:
        m = re.search(r'^BUILDNO\s*=\s*"(v\d+)"', f.read(), re.M)
    build = m.group(1) if m else ""

    try:
        head = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True,
                              text=True, cwd=ROOT).stdout.strip()
    except Exception:  # noqa: BLE001
        head = ""

    KEY = ["publish/js/app.js", "publish/data/boot.json", "publish/index.html"]
    cur = {}
    for k in KEY:
        try:
            cur[k] = hashlib.sha256(open(p(k), "rb").read()).hexdigest()
        except Exception as e:  # noqa: BLE001
            return rec("发版前回滚快照（同版 + 关键件字节对齐）", False, "读不到 %s: %r" % (k, e))

    hits, near_build = [], ""
    for d in sorted(os.listdir(root)):
        man = os.path.join(root, d, "MANIFEST.tsv")
        if not os.path.isfile(man):
            continue
        b, shas = "", {}
        with open(man, encoding="utf-8") as f:
            for line in f:
                k, _, v = line.rstrip("\n").partition("\t")
                if k == "BUILDNO":
                    b = v
                elif k != "HEAD":
                    shas[v] = k
        if b != build:
            continue
        near_build = d
        # 两重：清单记的 sha 要等于当前树（版本一致），快照里**实际文件重新算**也要等于清单记的
        # （快照没坏）。只比清单会假绿——实测给快照里的 app.js 追加 1 字节，清单照样写着原 sha。
        fresh = {}
        for k in KEY:
            fp = os.path.join(root, d, k)
            try:
                fresh[k] = hashlib.sha256(open(fp, "rb").read()).hexdigest()
            except Exception:  # noqa: BLE001
                fresh[k] = ""
        if all(shas.get(k) == cur[k] == fresh[k] for k in KEY):
            hits.append(d)

    if not hits:
        why = ("最近一份 build=%s 快照 %s 的关键件与本轮不同" % (build, near_build)) if near_build \
            else "没有任何 build=%s 的快照" % build
        return rec("发版前回滚快照（同版 + 关键件字节对齐）", False,
                   "%s；本轮 app.js=%s。先跑 bash tools/refresh_rollback.sh snapshot --label %s_pre-v后一版"
                   % (why, cur[KEY[0]][:12], build))
    return rec("发版前回滚快照（同版 + 关键件字节对齐）", True,
               "%s（%d 份命中，app.js/boot.json/index.html 三件字节全同；HEAD 不作判据，当前 %s）"
               % (hits[-1], len(hits), head))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no-expiry", action="store_true")
    ap.add_argument("--out", default="")
    a = ap.parse_args()

    check_buildno()
    check_cdn_keys()
    check_gz_consistency()
    check_freshness()
    check_selfcheck_copy()
    check_rollback_snapshot()
    if not a.no_expiry:
        check_expiry()

    fails = [r for r in ROWS if r[1] == "FAIL"]
    warns = [r for r in ROWS if r[1] == "WARN"]
    verdict = "FAIL" if fails else ("WARN" if warns else "PASS")

    lines = ["# 发版前置一致性体检（%s）" % time_str(), "",
             "| 检查项 | 结果 | 实测 |", "|---|---|---|"]
    for n, s, d in ROWS:
        lines.append("| %s | %s | %s |" % (n, s, d))
    lines += ["", "RESULT %s PASS=%d FAIL=%d WARN=%d" % (
        verdict, len(ROWS) - len(fails) - len(warns), len(fails), len(warns)), ""]

    text = "\n".join(lines)
    if a.out:
        with open(p(a.out) if not os.path.isabs(a.out) else a.out, "w", encoding="utf-8") as f:
            f.write(text)
    print(text)
    return 0 if not fails else 3


def time_str():
    import time
    return time.strftime("%Y-%m-%d %H:%M")


if __name__ == "__main__":
    sys.exit(main())
