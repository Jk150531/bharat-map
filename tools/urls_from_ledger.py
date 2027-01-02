#!/usr/bin/env python3
# 刷链日用它生成 finish 的 urls.tsv 骨架：默认从台账现值全量回填 36 条，
# 只把本轮真正重传的件用 --set key=短链 覆盖（其余保持现值即可过 1/6 校验）。
# 用法：
#   python3 tools/urls_from_ledger.py > /tmp/urls.tsv
#   python3 tools/urls_from_ledger.py --set app=https://aka.doubaocdn.com/s/xxxx?gz=1 --set boot=... 
#   python3 tools/urls_from_ledger.py --from-file urls_new.tsv   # 已有成品则只校验键齐不齐
import sys

LEDGER = "docs/cdn_ledger.tsv"


def load():
    rows = []
    for ln in open(LEDGER, encoding="utf-8"):
        ln = ln.rstrip("\n")
        if not ln or ln.startswith("#"):
            continue
        p = ln.split("\t")
        rows.append([p[0], p[2]])
    return rows


def main(argv):
    rows = load()
    keys = {k: u for k, u in rows}
    sets = {}
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--set":
            k, _, v = argv[i + 1].partition("=")
            if k not in keys:
                sys.exit(f"FAIL --set 未知 key: {k}")
            sets[k] = v
            i += 2
        elif a == "--from-file":
            got = {}
            for ln in open(argv[i + 1], encoding="utf-8"):
                ln = ln.rstrip("\n")
                if not ln or ln.startswith("#"):
                    continue
                p = ln.split("\t")
                got[p[0]] = p[1]
            miss = [k for k in keys if k not in got]
            extra = [k for k in got if k not in keys]
            print(f"CHECK n={len(got)} miss={len(miss)} extra={len(extra)}")
            if miss:
                print("MISS", miss)
            if extra:
                print("EXTRA", extra)
            return 0 if not miss and not extra else 3
        else:
            sys.exit(f"未知参数 {a}")
    for k, u in rows:
        print(f"{k}\t{sets.get(k, u)}")
    print(f"# total={len(rows)} patched={sorted(sets)}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
