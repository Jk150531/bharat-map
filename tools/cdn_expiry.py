#!/usr/bin/env python3
"""aka.doubaocdn 短链到期预判。
读 docs/cdn_ledger.tsv（每条链建链日 + ttl），算 --as-of 距到期天数，给刷新指令清单。
用法: python3 tools/cdn_expiry.py [--as-of YYYY-MM-DD] [--warn-days 2] [--quiet]
退出码: 0 全部安全 / 3 有链进入告警窗 / 4 有链已过期 / 2 用法或数据错
"""
import sys, json, datetime, argparse, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER = os.path.join(ROOT, "docs", "cdn_ledger.tsv")

STEPS = """刷新动作（顺序固定，别交换）:
 1 改版号 build_publish.py BUILDNO / version.json / sw.js 的 CACHE+MIRC
 2 python3 build_publish.py
 3 gzip -9 -c publish/js/app.js > /tmp/app.js.gz   # 上传 app，拿 ?gz=1 写回 cdn.json
 4 python3 build_publish.py                        # cdn.json 变了要重跑
 5 cp sw.js version.json manifest.webmanifest publish/ && python3 make_fast.py
 6 上传 publish/fast.html（秒开短链）
 7 bash deploy_pages.sh && 轮询 Pages grep -o 'v[0-9]\\{3\\}"'
 8 bash push_mirror.sh "<label>"
 9 python3 tools/link_check.py --fast-url <新秒开短链>   # 必须 35/35 200
10 bash tools/alive_tick.sh                              # 复检三入口
"""


def load(as_of):
    rows, errs = [], []
    with open(LEDGER, encoding="utf-8") as f:
        for ln, line in enumerate(f, 1):
            line = line.rstrip("\n")
            if not line or line.startswith("#"):
                continue
            p = line.split("\t")
            if len(p) < 5:
                errs.append(f"line {ln}: 列数 {len(p)} < 5")
                continue
            key, fpath, url, created, ttl = p[0], p[1], p[2], p[3], p[4]
            try:
                c = datetime.date.fromisoformat(created)
                t = int(ttl)
            except ValueError as e:
                errs.append(f"line {ln} {key}: {e}")
                continue
            rows.append(dict(key=key, file=fpath, url=url, created=c, ttl=t,
                             left=(c + datetime.timedelta(days=t) - as_of).days))
    return rows, errs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--as-of", default=datetime.date.today().isoformat())
    ap.add_argument("--warn-days", type=int, default=2)
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()
    try:
        as_of = datetime.date.fromisoformat(a.as_of)
    except ValueError:
        print("BAD --as-of", a.as_of); return 2
    if a.warn_days < 0:
        print("BAD --warn-days"); return 2
    rows, errs = load(as_of)
    if not rows:
        print("NO ROWS in", LEDGER); return 2
    warn = [r for r in rows if 0 < r["left"] <= a.warn_days]
    dead = [r for r in rows if r["left"] <= 0]
    if not a.quiet:
        print(f"as_of={as_of} links={len(rows)} warn_days={a.warn_days}")
        for r in rows:
            flag = "EXPIRED" if r["left"] <= 0 else ("WARN" if r["left"] <= a.warn_days else "ok")
            print(f"  {flag:7s} {r['key']:12s} left={r['left']:3d}d created={r['created']} ttl={r['ttl']} {r['file']}")
        for e in errs:
            print("  LEDGER_ERR", e)
    print(f"SUM links={len(rows)} warn={len(warn)} expired={len(dead)} min_left={min(r['left'] for r in rows)}")
    if dead or warn:
        print(STEPS)
    if dead:
        return 4
    if warn:
        return 3
    return 0


if __name__ == "__main__":
    sys.exit(main())
