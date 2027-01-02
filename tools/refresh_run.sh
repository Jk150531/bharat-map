#!/usr/bin/env bash
# 短链刷新日「一键编排」：把 docs/cdn_ledger.tsv 里那 7 条链换新的整条流程拆成两段，
# 中间只有「上传」这一步必须人工/工具做（FileBatchUpload 拿 aka 短链），其余全自动。
#
#   bash tools/refresh_run.sh build  [--build v390] [--dry-run] [--skip-precheck]
#       → 预检(refresh_drill) → 三处升版号 → build_publish → 打 app/boot 的 gz
#       → 打印 7 件上传清单(key/file/bytes/md5/是否带 ?gz=1)
#
#   bash tools/refresh_run.sh finish --urls urls.tsv [--label v390] [--mirror] [--dry-run]
#       → 校验 7 行 URL 与台账同源 → 写 cdn.json → 重建 → cp sw/version/manifest
#       → make_fast → 校验 fast 真引用了新 app → deploy_pages → 轮询 Pages 版号
#       → 重写台账(新 URL + created=今天) → 打印末行 SUM
#
# 退出码: 0 全过 / 3 有校验没过 / 2 用法或输入错 / 4 预检不过
# 为什么不并成一段：上传拿不到 URL 就无法写 cdn.json，硬塞会把「构建」和「发布」耦死，
# 一旦上传失败整个仓库停在半升版状态（v388 踩过）。
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
LEDGER="${LEDGER:-docs/cdn_ledger.tsv}"
TODAY="$(date +%F)"
MODE="${1:-}"; shift || true

DRY=0; BUMP=""; SKIP_PRE=0; URLS=""; LABEL=""; MIRROR=0; FASTURL=""
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --build) BUMP="${2:-}"; shift ;;
    --skip-precheck) SKIP_PRE=1 ;;
    --urls) URLS="${2:-}"; shift ;;
    --url) FASTURL="${2:-}"; shift ;;
    --label) LABEL="${2:-}"; shift ;;
    --mirror) MIRROR=1 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
  shift
done

rc_hard=0
run() { # 打印并执行（dry-run 只打印）
  if [ "$DRY" = 1 ]; then echo "  [dry] $*"; return 0; fi
  echo "  [run] $*"
  eval "$@" || { echo "FAIL: $*" >&2; return 1; }
}
fail() { echo "FAIL $*" >&2; rc_hard=3; }

cur_build() { grep -m1 '^BUILDNO' build_publish.py | sed 's/.*"\(v[0-9]*\)".*/\1/'; }

# 上传清单：从台账逐行算「本地该有哪件、多大、md5 多少」。
# 判据分两类，这是 2027-01-02 v394 真跑踩出来的：
#   ① 每版都要重传的（app/boot/relief*/core）：本地没件就是真失败 → missing++、rc=3；
#   ② 一次性容器（台账 fpath 列是 "(bios容器 256片)" 这种占位说明、不是本地路径）：
#      传过一次就长期复用，本地没有件是常态。早先把它也记成 MISSING 并置 rc=3，
#      结果每次 build 都恒返 3，rc 彻底失去判读价值（假红）。
list_uploads() {
  local key fpath url created ttl note f ok=0 missing=0 oneshot=0
  printf '%-11s %-26s %12s %34s %s\n' key file bytes md5 gz
  while IFS=$'\t' read -r key fpath url created ttl note; do
    case "$key" in ''|'#'*|key) continue ;; esac
    if [ "$key" = fast ]; then
      printf '%-11s %-26s %12s %34s %s\n' "$key" "publish/fast.html" "POST-FINISH" "-" "-"
      ok=$((ok+1)); continue
    fi
    case "$key" in
      app)   f="publish/js/app.js.gz" ;;
      boot)  f="publish/data/boot.json.gz" ;;
      core)  f="/tmp/data-core2.tar.gz" ;;
      *)     f="$fpath" ;;
    esac
    if [ -f "$f" ]; then
      ok=$((ok+1))
      printf '%-11s %-26s %12s %34s %s\n' "$key" "$f" "$(stat -c%s "$f")" "$(md5sum "$f" | cut -d' ' -f1)" \
        "$(case "$key" in app|boot) echo '?gz=1';; *) echo '-';; esac)"
    elif [ "$DRY" = 1 ]; then
      printf '%-11s %-26s %12s %34s %s\n' "$key" "$f" "[dry生成]" "-" \
        "$(case "$key" in app|boot) echo '?gz=1';; *) echo '-';; esac)"
    else
      case "$fpath" in
        '('*')'*|'('*) printf '%-11s %-26s %12s %34s %s\n' "$key" "$fpath" "ONESHOT" "-" "-"
                      oneshot=$((oneshot+1)) ;;
        *)            printf '%-11s %-26s %12s %34s %s\n' "$key" "$f" "MISSING" "-" "-"
                      missing=$((missing+1)) ;;
      esac
    fi
  done < "$LEDGER"
  echo "SUM list ok=$ok missing=$missing oneshot=$oneshot"
  [ "$missing" = 0 ] || return 3
  return 0
}

case "$MODE" in
build)
  CUR="$(cur_build)"; NEW="${BUMP:-v$(( ${CUR#v} + 1 ))}"
  echo "== refresh_run build  cur=$CUR -> new=$NEW  dry=$DRY today=$TODAY"
  if [ "$SKIP_PRE" = 0 ]; then
    echo "-- 1/5 前置体检 refresh_drill.py"
    python3 tools/refresh_drill.py || { echo "PRECHECK FAIL → 先修体检项再刷新" >&2; exit 4; }
    # 1b：drill 管「这条链能不能启动」，preflight 管「发版件齐不齐」，两者互不替代。
    # 必须在这里跑：preflight 的快照闸比的是「当前 BUILDNO vs 快照 BUILDNO」，一过 2/5 升版号
    # 当前版就成了新版，快照必然对不上；所以闸只能卡在升版号之前。
    echo "-- 1b/5 发版件齐备体检 preflight_release.py（含回滚快照闸，跳过到期联网项）"
    if ! python3 tools/preflight_release.py --no-expiry > /tmp/preflight_build.log 2>&1; then
      grep -E 'FAIL' /tmp/preflight_build.log | head -6 >&2
      echo "PREFLIGHT FAIL → 发版件不齐/无回滚快照，先补再刷新（全表 /tmp/preflight_build.log）" >&2
      exit 4
    fi
  else
    echo "-- 1/5 前置体检查询 SKIP(--skip-precheck)"
  fi

  echo "-- 2/5 三处升版号（每处必须恰好命中 1 次，否则中止）"
  if [ "$DRY" = 1 ]; then
    echo "  [dry] build_publish.py: BUILDNO \"$CUR\" -> \"$NEW\""
    echo "  [dry] version.json: bharat${CUR#v} -> bharat${NEW#v} , date=$TODAY"
    echo "  [dry] sw.js: CACHE bharat-${CUR}-1 -> bharat-${NEW}-1 ; MIRC bharat-${CUR}-mir -> bharat-${NEW}-mir"
  else
    python3 - "$CUR" "$NEW" "$TODAY" <<'PY' || exit 3
import json, sys, re
cur, new, today = sys.argv[1], sys.argv[2], sys.argv[3]
def sub1(path, old, new, label):
    s = open(path, encoding="utf-8").read()
    n = s.count(old)
    if n != 1:
        sys.exit(f"BUMP FAIL {label}: 命中 {n} 处（要求 1）: {old!r}")
    open(path, "w", encoding="utf-8").write(s.replace(old, new, 1))
    print(f"  bump {label}: {old!r} -> {new!r}")
sub1("build_publish.py", f'BUILDNO = "{cur}"', f'BUILDNO = "{new}"', "build_publish.py")
sub1("sw.js", f'CACHE = "bharat-{cur}-1"', f'CACHE = "bharat-{new}-1"', "sw.js CACHE")
sub1("sw.js", f'MIRC = "bharat-{cur}-mir"', f'MIRC = "bharat-{new}-mir"', "sw.js MIRC")
v = json.load(open("version.json", encoding="utf-8"))
if v.get("build") != f"bharat{cur[1:]}":
    sys.exit(f"BUMP FAIL version.json: build={v.get('build')} 与 BUILDNO {cur} 不一致")
v["build"] = f"bharat{new[1:]}"; v["date"] = today
open("version.json", "w", encoding="utf-8").write(json.dumps(v, ensure_ascii=False, separators=(",", ":")))
print(f"  bump version.json: bharat{cur[1:]} -> bharat{new[1:]} date={today}")
PY
  fi

  echo "-- 3/5 build_publish.py（内联 + terser 压缩 + 核心包 + boot.json + index.html）"
  # 坑：terser 装不到时 build_publish 会**静默**退回「只剥注释」的版本，构建照样成功，
  # 只是 publish/js/app.js 从 510 901 B 涨到 619 385 B、app gz 从 173 248 B 涨到 200 053 B（+15%）。
  # 所以先卡 terser 可执行位，构建后再卡 app.js 体积上限 560 000 B。
  if [ "$DRY" = 0 ]; then
    TERS_A="$ROOT/_tools/node_modules/terser/bin/terser"; TERS_B="/tmp/node_modules/terser/bin/terser"
    if [ ! -x "$TERS_A" ] && [ ! -x "$TERS_B" ]; then
      echo "FAIL terser 不在 _tools/node_modules/terser/bin/terser 也不在 /tmp/node_modules —— 构建会出未压版，已中止" >&2
      exit 3
    fi
  fi
  run "python3 build_publish.py > /tmp/refresh_build.log 2>&1" || exit 3
  if [ "$DRY" = 0 ]; then
    tail -3 /tmp/refresh_build.log
    AJS=$(stat -c%s publish/js/app.js)
    if [ "$AJS" -gt 560000 ]; then
      echo "FAIL publish/js/app.js=$AJS B 超过 560 000（terser 退回注释剥离？），中止" >&2; exit 3
    fi
    echo "  app.js=$AJS B（terser 压缩生效，基准 510 901 B）"
  fi

  echo "-- 4/5 打 app / boot 的 gz（上传的是 gz 文件、URL 要带 ?gz=1）"
  run "gzip -9 -c publish/js/app.js > publish/js/app.js.gz" || exit 3
  run "gzip -9 -c publish/data/boot.json > publish/data/boot.json.gz" || exit 3

  echo "-- 5/5 重打核心包 /tmp/data-core2.tar.gz（8 个 core + evx-*，必须 25 个成员，成员名带 data/ 前缀）"
  if [ "$DRY" = 1 ]; then echo "  [dry] tar(25 json) -> /tmp/data-core2.tar.gz"; else
    ( cd publish && python3 - <<'PY' || exit 3
import tarfile, os
core = ["regions.json","rivers.json","land-far.json","paleo.json","physgeo.json",
        "site-coords.json","polity-colors.json","figures.json"]
files = ["data/"+f for f in core]
files += ["data/"+f for f in sorted(os.listdir("data")) if f.startswith("evx-")]
if len(files) != 25:
    raise SystemExit(f"CORE FAIL 成员数 {len(files)} != 25: {files}")
with tarfile.open("/tmp/data-core2.tar.gz","w:gz",compresslevel=9) as t:
    for p in files: t.add(p, arcname=p)
print(f"  core {len(files)} 个 json -> {os.path.getsize('/tmp/data-core2.tar.gz')} B")
PY
    ) || exit 3
  fi

  echo
  echo "== 上传清单（6 件 build 批 + fast 后置，key 与 $LEDGER 一一对应；上传后把短链写进 urls.tsv 再跑 finish）"
  list_uploads || rc_hard=3
  echo "SUM build=$NEW 清单=6件+fast后置 rc=$rc_hard"
  exit "$rc_hard"
;;
buildcheck)
  # 发版日前夜单跑这一项：只看「每版该重传的件齐不齐」，不碰版号、不跑 build。
  echo "== refresh_run buildcheck  ledger=$LEDGER  dry=$DRY"
  list_uploads; rc=$?
  echo "SUM buildcheck rc=$rc"
  exit "$rc"
;;

finish)
  [ -n "$URLS" ] || { echo "用法: refresh_run.sh finish --urls urls.tsv" >&2; exit 2; }
  [ -f "$URLS" ] || { echo "urls 文件不存在: $URLS" >&2; exit 2; }
  echo "== refresh_run finish  urls=$URLS  label=${LABEL:-auto}  dry=$DRY  today=$TODAY"

  echo "-- 1/6 校验 urls（7 个 key 与台账完全对齐 / 全是 aka 短链 / app,boot 带 ?gz=1）"
  python3 - "$URLS" "$LEDGER" <<'PY' || exit 2
import sys
urls, ledger = sys.argv[1], sys.argv[2]
def keys(p):
    out = []
    for ln in open(p, encoding="utf-8"):
        ln = ln.rstrip("\n")
        if not ln or ln.startswith("#"): continue
        out.append(ln.split("\t")[0])
    return out
want = [k for k in keys(ledger) if k != "fast"]   # fast 不在 build 批，finish 之后由 fastpost 补
got = {}
for ln in open(urls, encoding="utf-8"):
    ln = ln.rstrip("\n")
    if not ln or ln.startswith("#"): continue
    p = ln.split("\t")
    if len(p) < 2: sys.exit(f"URLS 坏行: {ln!r}")
    got[p[0]] = p[1].strip()
miss = [k for k in want if k not in got]
extra = [k for k in got if k not in want and k != "fast"]
if miss or extra:
    sys.exit(f"URLS KEY 不齐: miss={miss} extra={extra} want={want}")
for k, u in got.items():
    if not u.startswith("https://aka.doubaocdn.com/s/"):
        sys.exit(f"URLS {k} 不是 aka 短链: {u}")
    if k in ("app", "boot") and not u.endswith("?gz=1"):
        sys.exit(f"URLS {k} 必须带 ?gz=1（上传的是 gz 文件）: {u}")
    if k in ("fast", "core", "relief", "relief_m", "relief_webp") and "?gz=1" in u:
        sys.exit(f"URLS {k} 不该带 ?gz=1（明文件）: {u}")
print(f"  URLS OK n={len(got)} keys={sorted(got)}")
PY

  echo "-- 2/6 写 cdn.json（5 条；fast/core 不进 cdn.json，属独立入口）"
  if [ "$DRY" = 1 ]; then echo "  [dry] cdn.json <- urls(app,boot,relief_m,relief,relief_webp)"; else
    python3 - "$URLS" <<'PY' || exit 3
import json, sys
u = {}
for ln in open(sys.argv[1], encoding="utf-8"):
    ln = ln.rstrip("\n")
    if not ln or ln.startswith("#"): continue
    p = ln.split("\t"); u[p[0]] = p[1].strip()
cdn = {
 "js/app.js": u["app"],
 "data/boot.json": u["boot"],
 "assets/relief-m.jpg": u["relief_m"],
 "assets/relief.jpg": u["relief"],
 "assets/relief-m.webp": u["relief_webp"],
}
open("cdn.json", "w", encoding="utf-8").write(json.dumps(cdn, ensure_ascii=False, indent=1))
print("  cdn.json 5 条已写")
PY
  fi
  echo "   → 写 fast-bundle.json（核心包短链，make_fast 从这里取；只 1 条 URL）"
  if [ "$DRY" = 1 ]; then echo "  [dry] fast-bundle.json.url <- urls(core)"; else
    python3 - "$URLS" <<'PY2' || exit 3
import json, sys
u = {}
for ln in open(sys.argv[1], encoding="utf-8"):
    ln = ln.rstrip("\n")
    if not ln or ln.startswith("#"): continue
    p = ln.split("\t"); u[p[0]] = p[1].strip()
old = json.load(open("fast-bundle.json", encoding="utf-8")).get("url", "")
if old == u["core"]:
    print("  fast-bundle 已是新链，跳过")
else:
    json.dump({"url": u["core"]}, open("fast-bundle.json", "w", encoding="utf-8"))
    print(f"  fast-bundle {old} -> {u['core']}")
PY2
  fi
  echo "   → 重建（cdn.json / fast-bundle.json 变了必须重跑，否则 index/fast 里还是旧短链）"
  run "python3 build_publish.py > /tmp/refresh_build2.log 2>&1" || exit 3
  run "cp -f sw.js version.json manifest.webmanifest publish/" || exit 3
  run "python3 make_fast.py > /tmp/refresh_fast.log 2>&1" || exit 3

  echo "-- 3/6 校验 fast.html 真引用了新 app/boot 短链（不是旧链残留）"
  if [ "$DRY" = 1 ]; then echo "  [dry] grep 新 app/boot 短链 in publish/fast.html"; else
    APPU=$(awk -F'\t' '$1=="app"{print $2}' "$URLS"); BOOTU=$(awk -F'\t' '$1=="boot"{print $2}' "$URLS")
    for u in "$APPU" "$BOOTU"; do
      grep -qF "$u" publish/fast.html || fail "fast.html 里没有 $u"
    done
    FB=$(stat -c%s publish/fast.html); FM=$(md5sum publish/fast.html | cut -d' ' -f1)
    echo "  fast.html $FB B md5=$FM"
  fi

  echo "-- 4/6 deploy_pages.sh（铺到 Pages 根）"
  run "bash deploy_pages.sh \"publish: ${LABEL:-refresh}\"" || fail "deploy_pages 失败"
  echo "-- 5/6 轮询 Pages 版号（最长 90s，8 档）"
  if [ "$DRY" = 1 ]; then echo "  [dry] poll https://jk150531.github.io/bharat-map/ for build marker"; else
    NB=$(python3 -c "import json;print(json.load(open('version.json'))['build'].replace('bharat','v'))")
    ok=0
    for i in 1 2 3 4 5 6 7 8; do
      sleep 8
      # 必须打 cache-buster：GitHub Pages 的 index.html 走 CDN，裸 URL 会被缓存住，
      # 实测 8 档全 miss 但带 ?cb= 一拉就是新版（v390 首刷踩到）
      if curl -sL --max-time 20 -H 'Cache-Control: no-cache' -H 'Pragma: no-cache' \
           "https://jk150531.github.io/bharat-map/?cb=$i$RANDOM$RANDOM" | grep -qF "$NB\""; then ok=1; break; fi
      echo "   poll $i miss ($NB)"
    done
    [ "$ok" = 1 ] && echo "  Pages OK 命中 $NB" || fail "Pages 轮询 90s 未命中 $NB"
  fi

  echo "-- 6/6 重写台账（7 条新 URL + created=$TODAY）+ 可选镜像"
  if [ "$DRY" = 1 ]; then echo "  [dry] rewrite $LEDGER"; else
    python3 - "$URLS" "$TODAY" <<'PY' || fail "台账重写失败"
import sys, os
urls, today = sys.argv[1], sys.argv[2]
u = {}
for ln in open(urls, encoding="utf-8"):
    ln = ln.rstrip("\n")
    if not ln or ln.startswith("#"): continue
    p = ln.split("\t"); u[p[0]] = p[1].strip()
path = "docs/cdn_ledger.tsv"
out, n = [], 0
for ln in open(path, encoding="utf-8"):
    if ln.startswith("#") or not ln.strip():
        out.append(ln); continue
    p = ln.rstrip("\n").split("\t")
    if p[0] in u:
        p[2] = u[p[0]]; p[3] = today; n += 1
    out.append("\t".join(p) + "\n")
open(path, "w", encoding="utf-8").writelines(out)
print(f"  ledger 改 {n} 行 created={today}")
PY
  fi

  echo "-- 6b/6 台账 -> 家机探测表 JSON 同源（commit 前生成，保证镜像里是最新 7 条）"
  if [ "$DRY" = 1 ]; then echo "  [dry] python3 tools/gen_probe_table.py && --check"; else
    run "python3 tools/gen_probe_table.py" || fail "探测表 JSON 生成失败"
    run "python3 tools/gen_probe_table.py --check" || fail "探测表 JSON 与台账漂移（--check rc!=0）"
  fi
  if [ "$MIRROR" = 1 ]; then run "timeout 90 bash push_mirror.sh \"${LABEL:-refresh}\"" || fail "push_mirror 失败"; fi

  echo
  echo "== 收尾自检（只读，不算进编排）"
  echo "   python3 tools/cdn_expiry.py            # 新 ttl 7 天，min_left 应回到 6~7"
  echo "   python3 tools/link_check.py --fast-url <新 fast 短链>   # 必须 35/35 200"
  echo "   bash tools/alive_tick.sh               # 三入口复检"
  echo "   bash tools/fastpost_guard.sh           # 刷新日前先跑：fastpost 4 档（正例 + 3 负例）
   bash tools/refresh_rollback.sh snapshot --label pre-refresh   # 开跑前先拍快照（回滚靠它）
   # 出事退回：bash tools/refresh_rollback.sh restore --dir <快照目录> [--deploy]
   python3 tools/verify_live.py           # 上线后对账：线上版号/字节、cdn.json、fast-bundle、fast.html 互指、7 链内容 sha（末行 SUM vlive）"
  echo "   bash tools/refresh_run.sh fastpost --url <新 fast 短链> [--mirror]   # finish 之后传 publish/fast.html 并回写台账
   【家机】把 tools/home/link_probe_urls.json 覆盖到 D:\\Tools\\bharat\\（ps1 读它，不再手抄 7 条）"
  echo "   【家机】powershell -NoProfile -File D:\\Tools\\bharat\\link_probe.ps1 -NoDone   # 末行须 src=json total=7 ok=7"
  if [ "$DRY" = 1 ]; then
    echo "SUM finish=dry checks=ok rc=$rc_hard"
  else
    echo "SUM finish files=7 rc=$rc_hard"
  fi
  exit "$rc_hard"
;;
fastpost)
  [ -n "$FASTURL" ] || { echo "用法: refresh_run.sh fastpost --url https://aka.doubaocdn.com/s/xxxx" >&2; exit 2; }
  case "$FASTURL" in https://aka.doubaocdn.com/s/*) : ;; *) echo "FAIL 不是 aka 短链: $FASTURL" >&2; exit 2 ;; esac
  case "$FASTURL" in *'?gz=1'*) echo "FAIL fast 是明文件，不该带 ?gz=1: $FASTURL" >&2; exit 2 ;; esac
  [ -f publish/fast.html ] || { echo "FAIL publish/fast.html 不存在，先跑 finish" >&2; exit 2; }
  echo "== refresh_run fastpost  url=$FASTURL  dry=$DRY today=$TODAY"
  if [ "$DRY" = 0 ]; then
    # aka 对 HEAD 一律 404，只能 GET 回取；比 md5 才能证明「传上去的就是刚 make_fast 出来的那份」
    curl -sL --max-time 60 "$FASTURL" -o /tmp/fast_aka.html || { echo "FAIL 回取 $FASTURL" >&2; exit 3; }
    AM=$(md5sum /tmp/fast_aka.html | cut -d' ' -f1); BM=$(md5sum publish/fast.html | cut -d' ' -f1)
    echo "  aka $(stat -c%s /tmp/fast_aka.html) B md5=$AM"
    echo "  loc $(stat -c%s publish/fast.html) B md5=$BM"
    [ "$AM" = "$BM" ] || { echo "FAIL aka 落地内容与 publish/fast.html 不一致（传的是 build 期旧文件？）" >&2; exit 3; }
    echo "  -- 回写台账 fast 行（url + created=$TODAY）"
    printf 'fast\t%s\n' "$FASTURL" > /tmp/urls_fast.tsv
    python3 - /tmp/urls_fast.tsv "$TODAY" <<'PYF' || { echo "FAIL 台账 fast 行回写失败" >&2; exit 3; }
import sys
u = {}
for ln in open(sys.argv[1], encoding="utf-8"):
    ln = ln.rstrip("\n")
    if not ln or ln.startswith("#"): continue
    p = ln.split("\t"); u[p[0]] = p[1].strip()
path = "docs/cdn_ledger.tsv"
out, n = [], 0
for ln in open(path, encoding="utf-8"):
    if ln.startswith("#") or not ln.strip():
        out.append(ln); continue
    p = ln.rstrip("\n").split("\t")
    if p[0] in u:
        p[2] = u[p[0]]; p[3] = sys.argv[2]; n += 1
    out.append("\t".join(p) + "\n")
open(path, "w", encoding="utf-8").writelines(out)
print(f"  ledger fast 行已改 created={sys.argv[2]} n={n}")
PYF
    python3 tools/gen_probe_table.py || { echo "FAIL 探测表生成失败" >&2; exit 3; }
    python3 tools/gen_probe_table.py --check || { echo "FAIL 探测表与台账漂移" >&2; exit 3; }
    if [ "$MIRROR" = 1 ]; then timeout 90 bash push_mirror.sh "${LABEL:-fastpost}" || { echo "FAIL push_mirror" >&2; exit 3; }; fi
    echo "   python3 tools/verify_live.py   # fast 项现在应该 PASS（aka 与本地同 md5）"
  fi
  if [ "$rc_hard" = 0 ]; then
    echo "-- 7/7 顺手拍上线快照（重复跑自动跳过；脏树 rc=4 拦住）"
    bash tools/refresh_run.sh postsnap || rc_hard=3
  fi
  echo "SUM fastpost ok rc=$rc_hard"
  exit "$rc_hard"
;;
postsnap)
  # 发完版立刻拍「上线版」自己的回退点。2027-01-02 v394 真跑漏了这一步，
  # 次日跑 preflight 第 7 项当场红（"没有任何 build=v394 的快照"）——
  # 因为 v393_pre-v394 记的是 v393，而闸找的是「当前版」。做成命令就不再靠人记。
  CUR="$(cur_build)"; N="${CUR#v}"
  ROOT_S="${SNAP_ROOT:-/home/user/bharat_snap}"
  echo "== refresh_run postsnap  build=$CUR  root=$ROOT_S"
  DIRTY="$(git status --porcelain | wc -l | tr -d ' ')"
  if [ "$DIRTY" != 0 ]; then
    echo "FAIL 工作树脏 $DIRTY 项：脏树拍出来的快照不代表线上那份字节，先 commit" >&2
    git status --porcelain | head -5 >&2
    echo "SUM postsnap rc=4 dirty=$DIRTY"; exit 4
  fi
  HIT="$(ls -d "$ROOT_S"/*_v"$N"_post 2>/dev/null | tail -1)"
  if [ -n "$HIT" ]; then
    echo "-- 已有 $CUR 的上线快照，跳过：$HIT"
    echo "SUM postsnap rc=0 skip=1 dir=$HIT"; exit 0
  fi
  if [ "$DRY" = 1 ]; then echo "  [dry] bash tools/refresh_rollback.sh snapshot --label v${N}_post"; echo "SUM postsnap rc=0 dry=1"; exit 0; fi
  bash tools/refresh_rollback.sh snapshot --label "v${N}_post" | tail -2 || {
    echo "FAIL snapshot 失败" >&2; echo "SUM postsnap rc=4"; exit 4; }
  DIR_NEW="$(ls -d "$ROOT_S"/*_v"$N"_post 2>/dev/null | tail -1)"
  if [ "$ROOT_S" = "/home/user/bharat_snap" ]; then
    python3 tools/preflight_release.py --no-expiry > /tmp/postsnap_preflight.log 2>&1
    grep -E '回滚快照' /tmp/postsnap_preflight.log | head -1
  else
    echo "  (SNAP_ROOT 被覆盖，跳过 preflight 复核)"
  fi
  echo "SUM postsnap rc=0 dir=$DIR_NEW"
  exit 0
;;
*)
  sed -n '2,20p' "$0"; exit 2 ;;
esac
