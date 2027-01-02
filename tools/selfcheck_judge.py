#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""selfcheck_judge.py —— 把设备回传的 RESULT 行变成可复算的验收判定（不接受「PASS 就是过了」）。

判定三条全绿才算 ACCEPT：
  1) 行首就是 RESULT PASS；
  2) total == 页面内嵌码位数（默认从 docs/selfcheck.html 的 CPS 数组数出来）；
  3) notdefJudge=1 且 notdefRefs>=2 —— 否则豆腐块判据没跑起来，PASS 只等于「没有空白字符」。

用法：
  python3 tools/selfcheck_judge.py --text "RESULT PASS tofu=0 blank=0 total=3569 notdefJudge=1 notdefRefs=3/6 vp=1280x800 dsf=1"
  echo "<回传的两行>" | python3 tools/selfcheck_judge.py
  python3 tools/selfcheck_judge.py --file docs/selfcheck_negcase_3569_20270101.log
退出码：0 ACCEPT / 3 REJECT / 2 输入里找不到 RESULT 行
"""
import argparse, io, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "docs", "selfcheck.html")


def expected_total(page=PAGE):
    try:
        t = io.open(page, encoding="utf-8").read()
        m = re.search(r"const CPS = \[(.*?)\];", t, re.S)
        if not m:
            return None
        return len([x for x in m.group(1).split(",") if x.strip()])
    except OSError:
        return None


def field(line, key):
    m = re.search(key + r"=([^\s]+)", line)
    return m.group(1) if m else None


def judge(line, want_total):
    if not line.startswith("RESULT "):
        return False, ["行首不是 RESULT"]
    reasons = []
    head = line.split()[1] if len(line.split()) > 1 else ""
    if head != "PASS":
        reasons.append("页面自身给出 " + (head or "空"))
    for k in ("tofu", "blank", "total", "notdefJudge"):
        if field(line, k) is None:
            reasons.append("缺字段 " + k)
    if reasons:
        return False, reasons
    tofu, blank = int(field(line, "tofu")), int(field(line, "blank"))
    total = int(field(line, "total"))
    nd, refs = field(line, "notdefJudge"), field(line, "notdefRefs")
    if tofu or blank:
        reasons.append("tofu=%d blank=%d（页面已判 FAIL，此处仅复核）" % (tofu, blank))
    if want_total is not None and total != want_total:
        reasons.append("total=%d 与页内码位 %d 不符（页面版本与源码不同步）" % (total, want_total))
    if nd != "1":
        reasons.append("notdefJudge=%s —— 豆腐块判据没成立" % nd)
    if refs is None:
        reasons.append("缺 notdefRefs（页为旧版，判据只有双 PUA 参照）")
    else:
        try:
            n, d = refs.split("/")
            if int(n) * 1.0 < 2:
                reasons.append("notdefRefs=%s 同形参照不足 2" % refs)
        except ValueError:
            reasons.append("notdefRefs 格式坏：" + refs)
    return (len(reasons) == 0), reasons


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text")
    ap.add_argument("--file")
    ap.add_argument("--page", default=PAGE)
    ap.add_argument("--expect-total", type=int, default=None)
    a = ap.parse_args()

    if a.text is not None:
        blob = a.text
    elif a.file:
        blob = io.open(a.file, encoding="utf-8", errors="replace").read()
    else:
        blob = sys.stdin.read()

    want = a.expect_total if a.expect_total is not None else expected_total(a.page)
    lines = [l.strip() for l in blob.splitlines() if "RESULT " in l]
    if not lines:
        print("JUDGE rc=2 输入里没有 RESULT 行；expect_total=%s" % want)
        return 2

    line = lines[0]
    ok, reasons = judge(line, want)
    print("JUDGE %s expect_total=%s" % ("ACCEPT" if ok else "REJECT", want))
    print("LINE  " + line[:220])
    for r in reasons:
        print("WHY   " + r)
    return 0 if ok else 3


if __name__ == "__main__":
    sys.exit(main())
