#!/usr/bin/env bash
# bharat-map 线上三入口健康复检（一条命令）
# 用法: bash tools/health_check.sh [--base URL] [--fast URL] [--quiet]
#   默认 base=https://jk150531.github.io/bharat-map/  fast=https://aka.doubaocdn.com/s/WUgKO8l8Qo
#   退出码: 0 全绿 / 1 有任一项 FAIL / 2 环境或文件缺失
# 判据（三条都必须成立，缺一条即 FAIL）:
#   index: HTTP 200 且 __BUILD 与 version.json 的 bharat<NNN> 对应的 v<NNN> 一致
#   app  : cdn.json js/app.js 短链必须带 -L 回取，gz 解压后 md5 == publish/js/app.js
#   fast : 秒开短链带 -L 回取，md5 == publish/fast.html，且内嵌 app 短链至少 1 处
set -u
cd "$(dirname "$0")/.." || exit 2
ROOT="$(pwd)"
BASE="https://jk150531.github.io/bharat-map/"
# fast 短链唯一来源 = docs/cdn_ledger.tsv 的 fast 行（每周刷链都会换，硬编码必假红）
fast_from_ledger() {
  _f=$1
  _u=$(awk -F'\t' '$1=="fast"{u=$3} END{print u}' "$_f" 2>/dev/null)
  [ -n "$_u" ] || _u="https://aka.doubaocdn.com/s/WUgKO8l8Qo"
  printf '%s' "$_u"
}
FAST="$(fast_from_ledger "$ROOT/docs/cdn_ledger.tsv")"
QUIET=0
while [ $# -gt 0 ]; do
  case "$1" in
    --base) BASE="$2"; shift 2 ;;
    --fast) FAST="$2"; shift 2 ;;
    --quiet) QUIET=1; shift ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
done
say() { [ "$QUIET" = 1 ] || echo "$*"; }
need() { [ -f "$1" ] || { echo "MISSING $1" >&2; exit 2; }; }
command -v curl >/dev/null && command -v gunzip >/dev/null && command -v md5sum >/dev/null || { echo "MISSING curl/gunzip/md5sum" >&2; exit 2; }
need version.json; need cdn.json; need publish/js/app.js; need publish/fast.html

EXPECT=$(python3 -c 'import json;print("v"+json.load(open("version.json"))["build"].replace("bharat",""))')
APP_SHORT=$(python3 -c 'import json;print(json.load(open("cdn.json"))["js/app.js"])')
LOCAL_APP=$(md5sum publish/js/app.js | cut -d" " -f1)
LOCAL_FAST=$(md5sum publish/fast.html | cut -d" " -f1)
say "EXPECT build=$EXPECT  app_short=$APP_SHORT  fast_short=$FAST"
say "LOCAL  app=$LOCAL_APP  fast=$LOCAL_FAST"

FAIL=0; TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

# ---- 1. index ----
read -r I_CODE I_SIZE I_TIME < <(curl -s -o "$TMP/index.html" -w "%{http_code} %{size_download} %{time_total}" "$BASE")
I_BUILD=$(grep -o '__BUILD *= *"[^"]*"' "$TMP/index.html" | head -1 | grep -o 'v[0-9]*')
if [ "$I_CODE" = "200" ] && [ "$I_BUILD" = "$EXPECT" ]; then
  say "PASS index $I_CODE ${I_SIZE}B ${I_TIME}s __BUILD=$I_BUILD"
else
  say "FAIL index $I_CODE ${I_SIZE}B ${I_TIME}s __BUILD=${I_BUILD:-none} expect=$EXPECT"; FAIL=1
fi

# ---- 2. app short link (gz) ----
A_DL=$(curl -sL -o "$TMP/app.js.gz" -w "%{http_code}" "$APP_SHORT")
A_GZ=$(md5sum "$TMP/app.js.gz" | cut -d" " -f1)
if gunzip -c "$TMP/app.js.gz" > "$TMP/app.js" 2>/dev/null; then
  A_RAW=$(md5sum "$TMP/app.js" | cut -d" " -f1)
else
  A_RAW="not-gzip"
fi
if [ "$A_DL" = "200" ] && [ "$A_RAW" = "$LOCAL_APP" ]; then
  say "PASS app   $A_DL gz_md5=$A_GZ raw_md5=$A_RAW"
else
  say "FAIL app   http=$A_DL raw_md5=$A_RAW local=$LOCAL_APP"; FAIL=1
fi

# ---- 3. fast (秒开) ----
F_DL=$(curl -sL -o "$TMP/fast.html" -w "%{http_code}" "$FAST")
F_MD5=$(md5sum "$TMP/fast.html" | cut -d" " -f1)
F_SIZE=$(wc -c < "$TMP/fast.html" | tr -d ' ')
F_LINK=$(grep -o 'aka\.doubaocdn\.com/s/[A-Za-z0-9_?=.-]*' "$TMP/fast.html" | wc -l | tr -d ' ')
if [ "$F_DL" = "200" ] && [ "$F_MD5" = "$LOCAL_FAST" ] && [ "$F_LINK" -ge 1 ]; then
  say "PASS fast  $F_DL ${F_SIZE}B md5=$F_MD5 app_links=$F_LINK"
else
  say "FAIL fast  http=$F_DL ${F_SIZE}B md5=$F_MD5 local=$LOCAL_FAST app_links=$F_LINK"; FAIL=1
fi

if [ "$FAIL" = 0 ]; then say "RESULT PASS"; exit 0; else say "RESULT FAIL"; exit 1; fi
