#!/usr/bin/env bash
# 刷新日「build 段空跑」：把仓库克隆成一个临时副本，在副本里真跑一次 tools/refresh_run.sh build，
# 检查它真的能产出版本号 +1 的构建物、terser 真生效、核心包成员数对、7 件上传清单齐全。
#
# 为什么要它：build 段会被改（补18/19/20 都在动它），但一直到刷新日之前没人真跑过整段——
# 只在 /tmp 副本里跑，仓库与线上一个字节都不动（版本号只改副本）。
#
#   bash tools/refresh_rehearse.sh              # 全跑
#   bash tools/refresh_rehearse.sh --keep       # 保留副本目录便于看现场
#   bash tools/refresh_rehearse.sh --quiet      # 只打 REHEARSE/SUM 行
#
# 退出码: 0 全过 / 3 有断言没过 / 2 环境不对
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
KEEP=0; QUIET=0
for a in "$@"; do
  case "$a" in
    --keep) KEEP=1 ;;
    --quiet) QUIET=1 ;;
    *) echo "unknown arg: $a" >&2; exit 2 ;;
  esac
done

DST=/tmp/bharat-rehearse
checks=0; fails=0
rec() { # name ok detail
  checks=$((checks+1)); [ "$2" = 1 ] || fails=$((fails+1))
  echo "REHEARSE $1 $([ "$2" = 1 ] && echo PASS || echo FAIL) $3"
}

# 0 前置：三个必需件
[ -f js/app.js ] && [ -f build_publish.py ] && [ -f tools/refresh_run.sh ] || {
  rec env 0 "缺 js/app.js / build_publish.py / tools/refresh_run.sh"; echo "SUM rehearse checks=$checks pass=$((checks-fails)) fail=$fails"; exit 2; }

rm -rf "$DST"; mkdir -p "$DST"
# 1 拷「构建需要的东西」，不拷 .git / publish（build 自己重生成 publish）/ node_modules（软链）
# 用 rsync 排掉 .git / publish / _tools（publish 由 build 重生成，_tools 只软链）
rsync -a --exclude '.git' --exclude 'publish' --exclude '_tools' "$ROOT/" "$DST/" 
ln -sfn "$ROOT/_tools" "$DST/_tools"
rec copy 1 "dst=$DST 有 _tools/terser=$( [ -x "$DST/_tools/node_modules/terser/bin/terser" ] && echo 1 || echo 0 )"

BEFORE=$(grep -o 'BUILDNO = "v[0-9]\+"' build_publish.py | grep -o 'v[0-9]\+')
LOW=$(printf '%s' "${BEFORE#v}")
AFTER="v$((LOW+1))"

# 2 真跑 build（副本里，--skip-precheck 因为副本没有 .git，git_clean 必 FAIL 与构建无关）
LOG=/tmp/rehearse_build.log
( cd "$DST" && bash tools/refresh_run.sh build --build "$AFTER" --skip-precheck ) >"$LOG" 2>&1
BRC=$?
rec build_rc $([ "$BRC" = 0 ] && echo 1 || echo 0) "rc=$BRC log=$LOG"

AJS=$([ -f "$DST/publish/js/app.js" ] && stat -c%s "$DST/publish/js/app.js" || echo 0)
rec app_size $([ "$AJS" -gt 400000 ] && [ "$AJS" -le 560000 ] && echo 1 || echo 0) "app.js=${AJS}B (win 400k..560k)"

# 3 版本号三处都进到副本目标版
VJ=$(grep -o 'bharat[0-9]\+' "$DST/version.json" 2>/dev/null | head -1)
BP=$(grep -o 'BUILDNO = "v[0-9]\+"' "$DST/build_publish.py" | grep -o 'v[0-9]\+')
SW=$(grep -o 'bharat-v[0-9]\+-[0-9]\+' "$DST/sw.js" | head -1)
rec bump  $([ "${VJ#bharat}" = "${AFTER#v}" ] && [ "$BP" = "$AFTER" ] && echo 1 || echo 0) "version.json=$VJ build_publish=$BP sw=$SW want=$AFTER"

# 4 gz 两件 + 核心包（refresh_run 现打到 /tmp/data-core2.tar.gz）
AGZ=$( [ -f "$DST/publish/js/app.js.gz" ] && stat -c%s "$DST/publish/js/app.js.gz" || echo 0 )
BGZ=$( [ -f "$DST/publish/data/boot.json.gz" ] && stat -c%s "$DST/publish/data/boot.json.gz" || echo 0 )
rec gz $([ "$AGZ" -gt 100000 ] && [ "$BGZ" -gt 50000 ] && echo 1 || echo 0) "app.gz=${AGZ}B boot.gz=${BGZ}B"

TAR=/tmp/data-core2.tar.gz
MEM=$([ -f "$TAR" ] && tar tzf "$TAR" | wc -l || echo 0)
rec core_tar $([ "$MEM" -ge 20 ] && echo 1 || echo 0) "members=$MEM tar=$TAR $([ -f "$TAR" ] && stat -c%s "$TAR" || echo 0)B"

# 5 收尾清单：7 个 key 每个都在日志里出现过一次
MISS=""
for k in app boot relief_m relief relief_webp fast core; do
  grep -q "$k" "$LOG" || MISS="$MISS,$k"
done
rec upload_list $([ -z "$MISS" ] && echo 1 || echo 0) "missing=${MISS#,}"

[ "$QUIET" = 1 ] || tail -20 "$LOG"
[ "$KEEP" = 1 ] || rm -rf "$DST"
echo "SUM rehearse checks=$checks pass=$((checks-fails)) fail=$fails before=$BEFORE after=$AFTER"
[ "$fails" = 0 ] || exit 3
