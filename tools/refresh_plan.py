#!/usr/bin/env python3
# refresh_plan.py —— 短链到期时，把「该刷哪几件、按什么顺序、验什么」写成一张可照抄的计划表。
# 为什么要有它：看护只会喊「exp=FAIL(3)」，喊完还得有人翻 skill 查要传哪 5 件、什么顺序、验什么；
# 真正到期那天大概率是深夜或没人值守，把计划在报警的同时落成文件，谁接手都能直接执行。
# 只读 cdn.json + docs/cdn_ledger.tsv + version.json，不传不删不改，纯生成。
#
# 用法：
#   python3 tools/refresh_plan.py                    # 按今天算，不够期就不出计划
#   python3 tools/refresh_plan.py --as-of 2027-01-07 # 造日期出计划（负例/预演）
#   python3 tools/refresh_plan.py --as-of 2027-01-07 --out docs/watch/refresh_plan.md --force
import argparse, json, os, sys, datetime, subprocess, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# ledger 的 key → 仓库里的文件（与 cdn.json 的主键不是同一套写法，得显式对上）
LEDGER_KEY = {
    "app": "js/app.js",
    "boot": "data/boot.json",
    "relief_m": "assets/relief-m.jpg",
    "relief": "assets/relief.jpg",
    "relief_webp": "assets/relief-m.webp",
    "core": "(dist tar)",
}


def read_ledger():
    rows = {}
    with open("docs/cdn_ledger.tsv", encoding="utf-8") as f:
        for line in f:
            if line.startswith("#") or not line.strip():
                continue
            p = line.rstrip("\n").split("\t")
            if len(p) < 6:
                continue
            key, path, url, created, ttl, note = p[:6]
            rows[key] = dict(file=path, url=url, created=created, ttl=int(ttl), note=note)
    return rows


def expiry_rows(as_of):
    """直接借 cdn_expiry 的口径，不自己再算一遍（两处算法分叉是最容易出事的地方）。"""
    out = []
    p = subprocess.run([sys.executable, "tools/cdn_expiry.py", "--as-of", as_of],
                       capture_output=True, text=True)
    for line in p.stdout.splitlines():
        m = re.match(r"\s+(ok|WARN|EXPIRED)\s+(\S+)\s+left=\s*(-?\d+)d", line)
        if m:
            out.append(dict(flag=m.group(1), key=m.group(2), left=int(m.group(3))))
    return out, p.returncode


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--as-of", default=datetime.date.today().isoformat())
    ap.add_argument("--warn-days", type=int, default=2)
    ap.add_argument("--out", default="")
    ap.add_argument("--force", action="store_true", help="不够期也出计划（演练用）")
    a = ap.parse_args()

    rows, rc = expiry_rows(a.as_of)
    if not rows:
        print("BAD 读不到 cdn_expiry 输出"); return 2
    urgent = [r for r in rows if r["left"] <= a.warn_days]
    build = os.environ.get("BUILDNO") or ""
    if not build:
        m = re.search(r'BUILDNO\s*=\s*"(v\d+)"', open("build_publish.py", encoding="utf-8").read())
        build = m.group(1) if m else "v???"
    try:
        ver = json.load(open("version.json", encoding="utf-8"))
        nextbuild = "v%03d" % (int(ver["build"].replace("bharat", "")) + 1)
    except Exception:
        nextbuild = "v???"

    print("as_of=%s links=%d urgent=%d rc=%d build=%s next=%s"
          % (a.as_of, len(rows), len(urgent), rc, build, nextbuild))
    for r in rows:
        print("  %-7s %-12s left=%+3dd" % (r["flag"], r["key"], r["left"]))

    if not urgent and not a.force:
        print("SKIP 没有到期项（阈值 %dd），不出计划" % a.warn_days)
        return rc

    led = read_ledger()
    lines = []
    lines.append("# 短链刷新计划（%s 生成，按 as_of=%s 计）\n" % (datetime.datetime.now().strftime("%F %T"), a.as_of))
    lines.append("起因：以下 %d 条链剩余 <= %d 天，最紧的 %d 天。不刷则到期后首包 404、站点白屏。\n"
                 % (len(urgent), a.warn_days, min(r["left"] for r in urgent)))
    lines.append("\n## 一、要重传的件（顺序即执行顺序）\n")
    lines.append("| # | ledger key | 仓库文件 | 现短链 | 剩 | 备注 |")
    lines.append("| --- | --- | --- | --- | --- | --- |")
    # 7 条首包主链按固定执行序在前，其余到期键（28 帧链 + 补登键）按 key 排序跟在后面：
    # 旧版只列前 7 条，帧链到期时计划表里根本没有它们，照表执行会漏刷。
    order = ["app", "boot", "relief_m", "relief", "relief_webp", "core", "fast"]
    urgent_keys = [r["key"] for r in rows if r["left"] <= a.warn_days]
    tail = sorted(k for k in urgent_keys if k not in order)
    n = 0
    for k in order + tail:
        r = next((x for x in rows if x["key"] == k), None)
        if not r:
            continue
        n += 1
        meta = led.get(k, {})
        f = LEDGER_KEY.get(k) or meta.get("file") or k
        lines.append("| %d | `%s` | `%s` | %s | %+dd | %s |"
                     % (n, k, f, (meta.get("url") or "-")[:48], r["left"], meta.get("note", "")))
    lines.append("\n同一份文件重传即拿新短链、ttl 重置 7 天；**不需要改内容就不必升版号**，"
                 "但 `cdn.json` 换了 url 就必须重跑 `build_publish.py` 让 publish 侧同步。\n")

    lines.append("\n## 二、照抄命令（顺序固定，别调换）\n")
    lines.append("```bash")
    lines.append("cd /home/user/Doubao/chats/38459493251114242/bharat-site")
    lines.append("# 0) 改版号三处（只换 url 不换内容也要升，缓存才肯换）")
    lines.append("#    build_publish.py 第5行 BUILDNO / version.json / sw.js 的 CACHE+MIRC")
    lines.append('  %s -> %s' % (build, nextbuild))
    lines.append("git add -A && git commit -m \"刷链 %s\"" % nextbuild)
    lines.append("bash tools/refresh_run.sh build --build %s" % nextbuild)
    lines.append("# 1) 上传上面那 6 件（FileBatchUpload），逐件 curl -sL 回取比 md5")
    lines.append("curl -sL '<新短链>?cb=$RANDOM$RANDOM' | md5sum     # aka 对 HEAD 一律 404，只能 GET")
    lines.append("# 2) 写 urls.tsv（台账全部 %d 键：本次新上传的用新链覆盖，其余键沿用台账现 URL）后：" % len(led))
    lines.append("bash tools/refresh_run.sh finish --urls urls.tsv --mirror")
    lines.append("#    ↑ 必然 rc=3：Pages 轮询裸 URL 90s 全 miss 是 CDN 缓存假红，别回滚")
    lines.append("curl -sL 'https://jk150531.github.io/bharat-map/js/app.js?cb=$RANDOM$RANDOM' | md5sum")
    lines.append("# 3) 秒开页必须在 make_fast 之后传")
    lines.append("cp sw.js version.json manifest.webmanifest publish/ && python3 make_fast.py")
    lines.append("#    上传 publish/fast.html -> 拿新秒开短链")
    lines.append("bash tools/refresh_run.sh fastpost --url <新 fast 短链> --mirror")
    lines.append("python3 tools/verify_live.py            # 9 项全 PASS")
    lines.append("python3 tools/cdn_expiry.py --quiet     # min_left 应回到 7")
    lines.append("```\n")

    lines.append("\n## 三、验收判据（任一不过就不算完成）\n")
    lines.append("1. `cdn_expiry` 的 `SUM` 里 `min_left` 回到 6~7，`warn=0 expired=0`，rc=0；")
    lines.append("2. 每条新短链 `curl -sL` 回取的字节数与 md5 跟本地文件逐字节一致（`HEAD` 一律 404 不算失败）；")
    lines.append("3. `verify_live.py` 9 项 PASS（含 `tries=` 回显）；")
    lines.append("4. `docs/cdn_ledger.tsv` 里本次重传的行的 `created` 换成当天、`ttl=7`（只是沿填 urls.tsv 而未重传的行保持原 created）；")
    lines.append("5. `alive_status.sh` 回到 `STATUS rc=0 ALL-OK`。\n")

    lines.append("\n## 四、没刷成功时的退路\n")
    lines.append("- 上传半途失败：`cdn.json` 与台账都没动，线上仍是旧链，站点继续可用，直接重来即可；")
    lines.append("- `finish` rc=3 但带 `?cb=` 能取到新内容：**不要回滚**，那是缓存假红；")
    lines.append("- 真要回滚：`bash tools/refresh_rollback.sh roundtrip --dir <快照>`，快照在 `/home/user/bharat_snap/`。\n")

    body = "\n".join(lines)
    out = a.out or ("docs/watch/refresh_plan_%s.md" % a.as_of)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(body)
    print("PLAN %s %dB urgent=%d next=%s" % (out, len(body.encode()), len(urgent), nextbuild))
    print("SUM plan=%s urgent=%d rc=%d" % (out, len(urgent), rc))
    return rc


if __name__ == "__main__":
    sys.exit(main())
