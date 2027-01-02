#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""到期矩阵一条命令复跑：9 格 = (index|fast|selfcheck) × (平板 1280x800 dsf2 | 竖屏 800x1280 dsf2 | 桌面 1920x1080 dsf1 + 桌面 UA)。

为什么要它：每格口径不同（页面、视口、dsf、UA、用哪个注入器），以前要手敲 6 条命令、数字散在 6 份 log 里，
升一次版就得重爬一遍。现在一条命令跑完并出一张表；单格失败不影响其它格（各自独立子进程 + 超时）。

用法:
  env -u FONTCONFIG_FILE /opt/python3.12/bin/python3 tools/expired_matrix_run.py
      [--base https://jk150531.github.io/bharat-map/] [--only fast:desktop] [--out docs/expired_matrix_<build>.md]

判据（逐格）：
  index / fast ：子进程末行 RESULT PASS；同时要求汇总里每档 http==200（非 200 是 Pages 边缘 503，不是页面退化，重试）
  selfcheck    ：SUMMARY 里 pass==true 且 normal/aka404 两档 http==200
整表：9 格全 PASS 才是 PASS；任何一格 FAIL/NOTRUN 即 FAIL（打印是哪一格）。

坑（写进判据，别再踩）：
  * 线上 URL 一律带 &cb=（两个注入器内部已做）；单次 503/空文档不能当页面退化。
  * 必须 env -u FONTCONFIG_FILE，否则 selfcheck 的 POS 档被污染。
  * 桌面格必须 --ua desktop，否则是「宽屏 + 手机 UA」，标签计数会少（16/26 vs 17/27）。
"""
import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys

PY = "/opt/python3.12/bin/python3"
CELLS = [
    # name, kind, page, w, h, dsf, ua
    ("index:tablet",  "site", "index.html",      1280, 800,  2.0, "mobile"),
    ("index:desktop", "site", "index.html",      1920, 1080, 1.0, "desktop"),
    ("fast:tablet",   "site", "fast.html",       1280, 800,  2.0, "mobile"),
    ("fast:desktop",  "site", "fast.html",       1920, 1080, 1.0, "desktop"),
    ("selfcheck:tablet",  "selfcheck", None,     1280, 800,  2.0, "default"),
    ("selfcheck:desktop", "selfcheck", None,     1920, 1080, 1.0, "default"),
    # 竖屏三格：真机（小米平板5 nabu）是竖持用的，横屏 1280x800 不能代替竖屏 800x1280 ——
    # 到期降级时竖屏的骨架/占位盒（aspect 比例、贴底提示条）走向不同，必须单独实测。
    ("index:vert800",     "site", "index.html",   800, 1280,  2.0, "mobile"),
    ("fast:vert800",      "site", "fast.html",    800, 1280,  2.0, "mobile"),
    ("selfcheck:vert800", "selfcheck", None,      800, 1280,  2.0, "default"),
]


def run_cell(name, kind, page, w, h, dsf, ua, base, logdir, timeout):
    tools_dir = os.path.dirname(os.path.abspath(__file__))
    env = {k: v for k, v in os.environ.items() if k != "FONTCONFIG_FILE"}
    if kind == "site":
        cmd = [PY, os.path.join(tools_dir, "inject_expired.py"), base,
               "--page", page, "--w", str(w), "--h", str(h), "--dsf", str(int(dsf)),
               "--ua", ua, "--ready-s", "30"]
    else:
        # 必须把 base 传进去：否则 --base 对 selfcheck 格无效，负例（假 base）照样绿 —— 已实测踩过
        cmd = [PY, os.path.join(tools_dir, "inject_expired_selfcheck.py"),
               "--url", base.rstrip("/") + "/selfcheck.html",
               "--vp", "%dx%d" % (w, h), "--dsf", str(dsf)]
    log = os.path.join(logdir, "expired_matrix_%s_%s.log" % (name.replace(":", "_"),
                                                             dt.date.today().strftime("%Y%m%d")))
    try:
        p = subprocess.run(cmd, cwd=os.path.dirname(tools_dir), env=env,
                           capture_output=True, text=True, timeout=timeout)
        txt = (p.stdout or "") + (p.stderr or "")
        open(log, "w", encoding="utf-8").write(txt)
    except subprocess.TimeoutExpired:
        return {"cell": name, "verdict": "TIMEOUT", "detail": ">%ds" % timeout, "log": log}

    if kind == "site":
        res = re.findall(r"^RESULT (PASS|FAIL)$", txt, re.M)
        runs = re.findall(r"^RUN (\w+)\s+http=(\d+).*?t_ready=(\S+?)s .*?\| (PASS|FAIL)$", txt, re.M)
        http_bad = ["%s=%s" % (r[0].strip(), r[1]) for r in runs if r[1] != "200"]
        first = runs[0] if runs else ("?", "?", "?", "?")
        second = runs[1] if len(runs) > 1 else ("?", "?", "?", "?")
        ok = (res[-1:] == ["PASS"]) and not http_bad
        detail = "normal %ss / 404 %ss%s" % (first[2], second[2],
                                            ("  HTTP:" + ",".join(http_bad)) if http_bad else "")
        return {"cell": name, "verdict": "PASS" if ok else "FAIL", "detail": detail, "log": log}

    m = re.search(r"^SUMMARY (\{.*\})$", txt, re.M)
    summ = json.loads(m.group(1)) if m else {}
    okay = bool(summ.get("pass"))
    if summ:
        bad = [k for k, v in (summ.get("checks") or {}).items() if not v]
        detail = "normal %ss / aka404 %ss%s" % (summ.get("t_normal"), summ.get("t_aka404"),
                                               ("  红:" + ",".join(bad)) if bad else "")
    else:
        detail = "no SUMMARY"
    return {"cell": name, "verdict": "PASS" if okay else "FAIL", "detail": detail, "log": log}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="https://jk150531.github.io/bharat-map/")
    ap.add_argument("--only", default="", help="只跑某格，如 fast:desktop")
    ap.add_argument("--out", default="")
    ap.add_argument("--timeout", type=int, default=600)
    a = ap.parse_args()

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    logdir = os.path.join(root, "docs")
    os.makedirs(logdir, exist_ok=True)

    build = "unknown"
    try:
        vj = json.load(open(os.path.join(root, "version.json"), encoding="utf-8"))
        build = vj.get("build", "unknown")
    except Exception:
        pass

    rows = []
    for c in CELLS:
        if a.only and c[0] != a.only:
            continue
        print("== %s ..." % c[0], flush=True)
        r = run_cell(c[0], c[1], c[2], c[3], c[4], c[5], c[6], a.base, logdir, a.timeout)
        print("   %s  %s  (%s)" % (r["verdict"], r["detail"], os.path.basename(r["log"])), flush=True)
        rows.append(r)

    allpass = all(r["verdict"] == "PASS" for r in rows) and len(rows) == (1 if a.only else len(CELLS))
    print("\n%-20s %-8s %s" % ("CELL", "VERDICT", "DETAIL"))
    for r in rows:
        print("%-20s %-8s %s" % (r["cell"], r["verdict"], r["detail"]))
    print("\nRESULT %s  cells=%d/%d  base=%s  build=%s"
          % ("PASS" if allpass else "FAIL", sum(1 for r in rows if r["verdict"] == "PASS"),
             len(rows), a.base, build))

    out = a.out or os.path.join(logdir, "expired_matrix_run_%s.md" % build)
    with open(out, "w", encoding="utf-8") as f:
        f.write("# 到期矩阵复跑（%s，%s）\n\n" % (build, dt.datetime.now().strftime("%Y-%m-%d %H:%M")))
        f.write("base=%s\n\n| cell | verdict | detail | log |\n|---|---|---|---|\n" % a.base)
        for r in rows:
            f.write("| %s | %s | %s | `%s` |\n" % (r["cell"], r["verdict"], r["detail"],
                                                   os.path.basename(r["log"])))
        f.write("\n**%s** cells=%d/%d\n" % ("RESULT PASS" if allpass else "RESULT FAIL",
                                            sum(1 for r in rows if r["verdict"] == "PASS"), len(rows)))
    print("WROTE " + os.path.relpath(out, root))
    sys.exit(0 if allpass else 3)


if __name__ == "__main__":
    main()
