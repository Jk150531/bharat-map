#!/usr/bin/env bash
# fastpost 段闸门：4 档（1 正例 + 3 负例），全部在 /tmp 副本里跑，真仓库零改动。
# 为什么单开一档：fastpost 是 270101 才加的一段，它唯一的价值就是「aka 上那份内容和本地
# publish/fast.html 字节相同」——这条判据不拿真链跑一次，等于没写。
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
DST=/tmp/bharat-fp
checks=0; fails=0
rec() { checks=$((checks+1)); if [ "$2" = 1 ]; then echo "FPGUARD $1 PASS $3"; else echo "FPGUARD $1 FAIL $3"; fails=$((fails+1)); fi }

FAST_LIVE=$(awk -F'\t' '$1=="fast"{print $3}' docs/cdn_ledger.tsv)
[ -n "$FAST_LIVE" ] || { echo "缺台账 fast 行"; exit 2; }

rm -rf "$DST"; mkdir -p "$DST"
rsync -a --exclude '.git' --exclude '_tools' "$ROOT/" "$DST/"
ln -sfn "$ROOT/_tools" "$DST/_tools"
cd "$DST"

run_case() { # name expect_rc keyword url
  local out rc
  out=$(bash tools/refresh_run.sh fastpost --url "$4" 2>&1); rc=$?
  if [ "$2" = 0 ]; then
    [ "$rc" = 0 ] && rec "$1" 1 "rc=0" || rec "$1" 0 "rc=$rc $(echo "$out" | tail -1)"
  else
    if [ "$rc" = "$2" ] && echo "$out" | grep -q "$3"; then
      rec "$1" 1 "rc=$rc hit='$3'"
    else
      rec "$1" 0 "rc=$rc want=$2 miss='$3' $(echo "$out" | tail -1)"
    fi
  fi
}

# 负例 1：非 aka 域
run_case bad_host 2 '不是 aka 短链' 'https://example.com/s/abc'
# 负例 2：明文件带了 ?gz=1
run_case has_gz 2 '不该带' "${FAST_LIVE}?gz=1"
# 负例 3：aka 短链但内容不是这份 fast.html（拿 skill 那条链当「别的东西」）
run_case mismatch 3 '不一致' 'https://aka.doubaocdn.com/s/8jTBlamPYE'
# 正例：现役 fast 链 + 当前 publish/fast.html（必须先确认本地 md5 与台账一致，否则正例本身没意义）
L0=$(md5sum docs/cdn_ledger.tsv | cut -d' ' -f1)
run_case accept 0 '' "$FAST_LIVE"
L1=$(md5sum docs/cdn_ledger.tsv | cut -d' ' -f1)
rec ledger_write $([ "$L0" != "$L1" ] && echo 1 || echo 0) "h0=$(echo $L0|cut -c1-8) h1=$(echo $L1|cut -c1-8)"
FD=$(awk -F'\t' '$1=="fast"{print $4}' docs/cdn_ledger.tsv)
rec ledger_date $([ "$FD" = "$(date +%F)" ] && echo 1 || echo 0) "fast.created=$FD"
AM=$(md5sum /tmp/fast_aka.html 2>/dev/null | cut -d' ' -f1); BM=$(md5sum publish/fast.html | cut -d' ' -f1)
rec md5_same $([ "$AM" = "$BM" ] && echo 1 || echo 0) "aka=$(echo $AM|cut -c1-8) loc=$(echo $BM|cut -c1-8)"

cd "$ROOT"; rm -rf "$DST"
echo "SUM fpguard cases=$checks pass=$((checks-fails)) fail=$fails"
[ "$fails" = 0 ] || exit 3
