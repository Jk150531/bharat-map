#!/usr/bin/env python3
"""线上自检页与仓库正本是否同一份，且页内码位集没落后。

三关（任一不过 rc=3）：
  1. 线上 docs/selfcheck.html 的字节与 md5 与仓库正本全等（Pages 允许约 1 分钟延迟，故轮询）；
  2. 页内 CPS 数组长度 == docs/glyph_coverage.tsv 数据行数（不含表头行）；
  3. 页内 REFS 为 6 参照且含 notdefRefs 输出（旧版页两项都缺）。

用法：python3 tools/verify_selfcheck_live.py [--base URL] [--tries N] [--wait S] [--no-poll]
"""
import argparse, hashlib, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "docs", "selfcheck.html")
TSV = os.path.join(ROOT, "docs", "glyph_coverage.tsv")


def tsv_rows(p):
    # 首行是 "# block cp_hex ..." 表头，不计数
    n = 0
    with open(p, encoding="utf-8") as f:
        for i, ln in enumerate(f):
            if i == 0 and ln.startswith("#"):
                continue
            if ln.strip():
                n += 1
    return n


def cps_count(html):
    m = re.search(r"CPS\s*=\s*\[(.*?)\]", html, re.S)
    if not m:
        return None
    body = m.group(1).strip()
    return 0 if not body else len([x for x in body.split(",") if x.strip()])


def fetch(url, tries, wait, poll):
    last = ""
    for k in range(tries):
        cb = "%d" % time.time()
        u = url + ("&" if "?" in url else "?") + "cb=" + cb
        r = subprocess.run(["curl", "-sL", "--max-time", "60", u], capture_output=True)
        if r.returncode == 0 and r.stdout:
            return r.stdout, ""
        last = "curl rc=%s %s" % (r.returncode, r.stderr[:120])
        if not poll:
            break
        time.sleep(wait)
    return None, last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="https://jk150531.github.io/bharat-map/")
    ap.add_argument("--tries", type=int, default=6)
    ap.add_argument("--wait", type=float, default=20)
    ap.add_argument("--no-poll", action="store_true")
    a = ap.parse_args()
    url = a.base.rstrip("/") + "/selfcheck.html"

    repo = open(PAGE, "rb").read()
    h_repo = hashlib.md5(repo).hexdigest()
    want_total = tsv_rows(TSV)
    print("REPO selfcheck.html %dB md5=%s | tsv_rows=%d" % (len(repo), h_repo, want_total))

    live, err = fetch(url, a.tries, a.wait, not a.no_poll)
    why = []
    if live is None:
        print("FETCH FAIL " + err)
        print("VERDICT FAIL reason=fetch")
        return 3
    h_live = hashlib.md5(live).hexdigest()
    print("LIVE %s %dB md5=%s" % (url, len(live), h_live))
    if h_live != h_repo or len(live) != len(repo):
        why.append("线上与仓库正本不一致（md5 %s vs %s）" % (h_live, h_repo))

    txt = live.decode("utf-8", "replace")
    n_cps = cps_count(txt)
    print("LIVE CPS=%s want=%d" % (n_cps, want_total))
    if n_cps != want_total:
        why.append("页内码位集 %s != 覆盖表 %d（页落后于源码）" % (n_cps, want_total))

    refs = re.search(r"REFS\s*=\s*\[([^\]]*)\]", txt)
    n_refs = len([x for x in refs.group(1).split(",") if x.strip()]) if refs else 0
    print("LIVE REFS=%d notdefRefs=%s" % (n_refs, "yes" if "notdefRefs" in txt else "no"))
    if n_refs != 6:
        why.append("REF 参照 %d 个，应为 6" % n_refs)
    if "notdefRefs" not in txt:
        why.append("页内没有 notdefRefs 输出（旧版页）")

    for w in why:
        print("WHY  " + w)
    ok = not why
    print("VERDICT %s" % ("OK" if ok else "FAIL"))
    return 0 if ok else 3


if __name__ == "__main__":
    sys.exit(main())
