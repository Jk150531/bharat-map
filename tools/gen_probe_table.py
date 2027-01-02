#!/usr/bin/env python3
"""从 docs/cdn_ledger.tsv 生成家机 link_probe.ps1 用的 URL 表（JSON）。

为什么要有这一步：家机 D:\\Tools\\bharat\\link_probe.ps1 原来把 7 条 aka 短链写死在脚本里，
每周刷新后要手抄 7 个 id，抄错一个就把「全站存活」判反（到期后还会误报全站坏）。
现在唯一真源是台账，脚本只认台账生成的 JSON，家机那份 JSON 随刷新一起换。

用法: python3 tools/gen_probe_table.py [--out tools/home/link_probe_urls.json] [--check]
      --check 只校验不改盘：JSON 已存在且与台账一致则 rc=0，不一致 rc=3
输出: {"app": "...", "boot": "...", ...} 共 7 键 + "_meta"（created/ttl/生成时间）
退出码: 0 一致 / 3 与台账不一致（--check）/ 2 台账坏行或缺键
"""
import json, os, sys, datetime, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER = os.path.join(ROOT, "docs", "cdn_ledger.tsv")
KEYS = ["app", "boot", "relief_m", "relief", "relief_webp", "fast", "core"]
FILES = {
    "app": "publish/js/app.js.gz",
    "boot": "publish/data/boot.json.gz",
    "relief_m": "assets/relief-m.jpg",
    "relief": "assets/relief.jpg",
    "relief_webp": "assets/relief-m.webp",
    "fast": "publish/fast.html",
    "core": "/tmp/data-core2.tar.gz",
}


def load_ledger():
    rows, errs = {}, []
    with open(LEDGER, encoding="utf-8") as f:
        for ln, line in enumerate(f, 1):
            line = line.rstrip("\n")
            if not line or line.startswith("#"):
                continue
            p = line.split("\t")
            if len(p) < 5:
                errs.append(f"line {ln}: 列数 {len(p)} < 5")
                continue
            key, _f, url, created, ttl = p[0], p[1], p[2], p[3], p[4]
            if not url.startswith("https://aka.doubaocdn.com/s/"):
                errs.append(f"line {ln}: {key} 不是 aka 短链: {url}")
            if key in ("app", "boot") and not url.endswith("?gz=1"):
                errs.append(f"line {ln}: {key} 必须带 ?gz=1")
            if key not in ("app", "boot") and "?gz=1" in url:
                errs.append(f"line {ln}: {key} 不该带 ?gz=1")
            rows[key] = {"url": url, "created": created, "ttl": int(ttl)}
    return rows, errs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "tools", "home", "link_probe_urls.json"))
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()

    rows, errs = load_ledger()
    # v393：台账已补到 36 条（含 28 条逐帧快照链），白名单只保证 7 条主链在场，
    # 其余键原样带出去——否则 drill 的 probe_table 必报 json_diff（实测 2027-01-01）。
    miss = [k for k in KEYS if k not in rows]
    if errs or miss:
        print(f"GEN FAIL errs={errs} miss={miss}")
        return 2

    ALL = [k for k in KEYS] + sorted(k for k in rows if k not in KEYS)
    table = {k: rows[k]["url"] for k in ALL}
    table["_meta"] = {
        "source": "docs/cdn_ledger.tsv",
        "created": sorted({rows[k]["created"] for k in KEYS})[0] if len({rows[k]["created"] for k in KEYS}) == 1 else "mixed",
        "ttl_days": rows["app"]["ttl"],
        "keys": len(ALL),
        "generated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }
    text = json.dumps(table, ensure_ascii=False, indent=1) + "\n"

    if a.check:
        if not os.path.exists(a.out):
            print(f"GEN CHECK missing {a.out}")
            return 3
        old = json.load(open(a.out, encoding="utf-8"))
        diff = [k for k in ALL if old.get(k) != table[k]]
        if diff:
            print(f"GEN CHECK STALE diff={diff}")
            return 3
        print(f"GEN CHECK OK keys={len(ALL)} created={table['_meta']['created']} ttl={table['_meta']['ttl_days']}")
        return 0

    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    open(a.out, "w", encoding="utf-8").write(text)
    print(f"GEN OK {a.out} {os.path.getsize(a.out)}B keys={len(ALL)} created={table['_meta']['created']} ttl={table['_meta']['ttl_days']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
