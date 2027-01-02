#!/usr/bin/env bash
# 刷新日「出事能退回去」三件套：snapshot / verify / restore（另有 selftest 自证）。
# 为什么必须提前有：finish 一写完 cdn.json 就换了 app/boot 短链；此后 make_fast 失败或 Pages
# 轮询超时，线上 index 还是 v389、cdn.json 已指 v390 —— 半升版，没退路。
# 写死的边界：aka 已上传的新短链收不回来，旧链 7 天内仍可用；回滚只保证
# 「本地树 + 台账 + Pages」三方一致，不等于把远端物件删掉。
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
SNAP_ROOT="${SNAP_ROOT:-/home/user/bharat_snap}"
FILES="cdn.json fast-bundle.json version.json sw.js build_publish.py
docs/cdn_ledger.tsv tools/home/link_probe_urls.json
publish/index.html publish/fast.html publish/js/app.js publish/js/app.js.gz
publish/data/boot.json publish/data/boot.json.gz"
MODE="${1:-}"; shift || true
LABEL=""; DIR=""; DEPLOY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --label) LABEL="${2:-}"; shift ;;
    --dir)   DIR="${2:-}"; shift ;;
    --deploy) DEPLOY=1 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
  shift
done
case "$MODE" in
snapshot)
  TS=$(date +%Y%m%d_%H%M%S); DIR="$SNAP_ROOT/${TS}${LABEL:+_$LABEL}"
  mkdir -p "$DIR"; n=0; : > "$DIR/MANIFEST.tsv"
  for f in $FILES; do
    [ -f "$f" ] || { echo "SNAP SKIP 不存在 $f" >&2; continue; }
    mkdir -p "$DIR/$(dirname "$f")"; cp -p "$f" "$DIR/$f"
    printf '%s\t%s\n' "$(sha256sum "$f" | cut -d' ' -f1)" "$f" >> "$DIR/MANIFEST.tsv"; n=$((n+1))
  done
  printf 'HEAD\t%s\n' "$(git rev-parse --short HEAD 2>/dev/null || echo NOGIT)" >> "$DIR/MANIFEST.tsv"
  printf 'BUILDNO\t%s\n' "$(grep -m1 '^BUILDNO' build_publish.py | sed 's/.*"\(v[0-9]*\)".*/\1/')" >> "$DIR/MANIFEST.tsv"
  echo "SNAP dir=$DIR files=$n build=$(grep -m1 '^BUILDNO' "$DIR/MANIFEST.tsv" | cut -f2) head=$(grep -m1 '^HEAD' "$DIR/MANIFEST.tsv" | cut -f2)"
  echo "SUM snap files=$n dir=$DIR"; exit 0 ;;
verify|restore)
  [ -n "$DIR" ] || { echo "用法: refresh_rollback.sh $MODE --dir <快照目录>" >&2; exit 2; }
  [ -f "$DIR/MANIFEST.tsv" ] || { echo "快照清单缺失: $DIR/MANIFEST.tsv" >&2; exit 2; }
  ok=0; bad=0
  while IFS=$'\t' read -r sha f; do
    # 坑：HEAD/BUILDNO 两行是「键	值」，跳过必须按**第一列**判，按第二列判会把版本号当文件名算 DIFF
    case "$sha" in HEAD|BUILDNO) continue ;; esac
    if [ "$MODE" = restore ]; then
      [ -f "$DIR/$f" ] || { echo "  MISS 快照里没有 $f" >&2; bad=$((bad+1)); continue; }
      cp -p "$DIR/$f" "$f"
    fi
    if [ -f "$f" ] && [ "$(sha256sum "$f" | cut -d' ' -f1)" = "$sha" ]; then ok=$((ok+1)); else echo "  DIFF $f" >&2; bad=$((bad+1)); fi
  done < "$DIR/MANIFEST.tsv"
  echo "SUM rollback mode=$MODE dir=$DIR ok=$ok bad=$bad"
  if [ "$MODE" = restore ] && [ "$DEPLOY" = 1 ]; then
    [ "$bad" = 0 ] || { echo "FAIL 有文件没还原，不许部署" >&2; exit 3; }
    echo "  -- 重建 + 重铺 Pages（让线上和快照一致）"
    python3 build_publish.py > /tmp/rollback_build.log 2>&1 || { echo "FAIL build" >&2; exit 3; }
    python3 make_fast.py > /tmp/rollback_fast.log 2>&1 || { echo "FAIL make_fast" >&2; exit 3; }
    bash deploy_pages.sh "rollback: ${LABEL:-manual}" || { echo "FAIL deploy" >&2; exit 3; }
    echo "  Pages 已按快照重铺（旧短链 7 天内仍有效，aka 新链不回收）"
  fi
  [ "$bad" = 0 ] || exit 3
  exit 0 ;;
selftest)
  T=/tmp/bharat-rb; rm -rf "$T" /tmp/bharat-rb-snaps; mkdir -p "$T"
  rsync -a --exclude '.git' --exclude '_tools' "$ROOT/" "$T/"; ln -sfn "$ROOT/_tools" "$T/_tools"
  cd "$T"
  SNAP_ROOT=/tmp/bharat-rb-snaps bash tools/refresh_rollback.sh snapshot --label selftest > /tmp/rb1.log 2>&1
  D=$(sed -n 's/^SNAP dir=\([^ ]*\).*/\1/p' /tmp/rb1.log)
  H0=$(md5sum cdn.json version.json | md5sum | cut -d' ' -f1)
  echo '{"js/app.js":"https://aka.doubaocdn.com/s/BROKEN0000?gz=1"}' > cdn.json
  echo '{"build":"bharat999","date":"1999-01-01"}' > version.json
  H1=$(md5sum cdn.json version.json | md5sum | cut -d' ' -f1)
  V_BAD=$(bash tools/refresh_rollback.sh verify --dir "$D" 2>&1 | tail -1)
  bash tools/refresh_rollback.sh restore --dir "$D" > /tmp/rb3.log 2>&1
  H2=$(md5sum cdn.json version.json | md5sum | cut -d' ' -f1)
  V_OK=$(bash tools/refresh_rollback.sh verify --dir "$D" 2>&1 | tail -1)
  c=0; f=0
  rec(){ c=$((c+1)); if [ "$2" = 1 ]; then echo " RBGUARD $1 PASS $3"; else echo " RBGUARD $1 FAIL $3"; f=$((f+1)); fi; }
  rec snap_dir  $([ -n "$D" ] && [ -f "$D/MANIFEST.tsv" ] && echo 1 || echo 0) "dir=$D"
  rec corrupt   $([ "$H0" != "$H1" ] && echo 1 || echo 0) "h0=${H0:0:8} h1=${H1:0:8}"
  rec detect    $(echo "$V_BAD" | grep -q 'bad=[1-9]' && echo 1 || echo 0) "$V_BAD"
  rec restored  $([ "$H0" = "$H2" ] && echo 1 || echo 0) "h2=${H2:0:8}"
  rec verify_ok $(echo "$V_OK" | grep -q 'bad=0' && echo 1 || echo 0) "$V_OK"
  cd "$ROOT"; rm -rf "$T" /tmp/bharat-rb-snaps
  echo "SUM rbguard checks=$c pass=$((c-f)) fail=$f"
  [ "$f" = 0 ] || exit 3
  exit 0 ;;
roundtrip)
  # 用**真快照**在副本里走一遍 restore -> 重建，验「快照能不能精确复原当时的产物」。
  # 判据（2027-01-01 实测 v389）：publish/js/app.js、publish/data/boot.json、publish/index.html
  #   必须与快照字节完全相等；publish/js/app.js.gz / boot.json.gz **不可比 md5** ——
  #   gzip 头 4-8 字节写的是输入文件 mtime，每次重建都变（本轮实测头 mtime=1798768485），
  #   只能比 `zcat | sha256sum`。
  DIR="${DIR:-}"; [ -n "$DIR" ] || { echo "用法: refresh_rollback.sh roundtrip --dir <快照目录>" >&2; exit 2; }
  [ -f "$DIR/MANIFEST.tsv" ] || { echo "快照清单缺失: $DIR" >&2; exit 2; }
  T=/tmp/bharat-rt; rm -rf "$T"; mkdir -p "$T"
  rsync -a --exclude '.git' --exclude '_tools' "$ROOT/" "$T/"; ln -sfn "$ROOT/_tools" "$T/_tools"
  cd "$T"
  bash tools/refresh_rollback.sh restore --dir "$DIR" > /tmp/rt_restore.log 2>&1
  RB=$(tail -1 /tmp/rt_restore.log)
  python3 build_publish.py > /tmp/rt_build.log 2>&1; BRC=$?
  c=0; f=0
  rec(){ c=$((c+1)); if [ "$2" = 1 ]; then echo " RTRIP $1 PASS $3"; else echo " RTRIP $1 FAIL $3"; f=$((f+1)); fi; }
  rec restore $(echo "$RB" | grep -q 'bad=0' && echo 1 || echo 0) "$RB"
  rec build   $([ "$BRC" = 0 ] && echo 1 || echo 0) "rc=$BRC"
  for f1 in publish/js/app.js publish/data/boot.json publish/index.html; do
    a=$(sha256sum "$DIR/$f1" 2>/dev/null | cut -d' ' -f1)
    b=$(sha256sum "$f1" 2>/dev/null | cut -d' ' -f1)
    rec "bytes_$(basename "$f1")" $([ -n "$a" ] && [ "$a" = "$b" ] && echo 1 || echo 0) "snap=${a:0:8} new=${b:0:8}"
  done
  for g in publish/js/app.js.gz publish/data/boot.json.gz; do
    [ -f "$DIR/$g" ] || { echo " RTRIP $g SKIP 快照里没有（快照时该文件不存在）"; continue; }
    gzip -9 -c "${g%.gz}" > "/tmp/rt_$(basename "$g")" 2>/dev/null
    a=$(zcat "$DIR/$g" 2>/dev/null | sha256sum | cut -d' ' -f1)
    b=$(zcat "/tmp/rt_$(basename "$g")" 2>/dev/null | sha256sum | cut -d' ' -f1)
    rec "gunzip_$(basename "$g")" $([ -n "$a" ] && [ "$a" = "$b" ] && echo 1 || echo 0) "snap=${a:0:8} new=${b:0:8}"
  done
  cd "$ROOT"; rm -rf "$T"
  echo "SUM rtrip checks=$c pass=$((c-f)) fail=$f"
  [ "$f" = 0 ] || exit 3
  exit 0 ;;
*)
  sed -n '2,10p' "$0"; exit 2 ;;
esac
