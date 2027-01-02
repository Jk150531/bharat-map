#!/usr/bin/env bash
# 刷新日「finish 段闸门体检」：urls.tsv 是人工/工具产出的一步，也是最容易出错的一步
# （少一行、多一行、贴错域、gz 标记挂错），而 finish 一旦收下坏 urls 就会把 cdn.json 写成死链、
# 接着重建、部署、轮询——一路把坏链推上线。
#
# 这个脚本在 /tmp 副本里用 --dry-run 打 8 档 urls（1 档正例 + 6 档负例 + 1 档「dry-run 不许改文件」），
# 逐档断言退出码与报错关键词。真仓库与线上零改动。
#
#   bash tools/refresh_finish_guard.sh          # 全跑
#   bash tools/refresh_finish_guard.sh --keep   # 保留副本
#
# 退出码: 0 全过 / 3 有断言没过 / 2 环境不对
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"; KEEP=0
for a in "$@"; do case "$a" in --keep) KEEP=1 ;; *) echo "unknown arg: $a" >&2; exit 2 ;; esac; done

DST=/tmp/bharat-fguard
LEDGER=docs/cdn_ledger.tsv
checks=0; fails=0
rec() { checks=$((checks+1)); [ "$2" = 1 ] || fails=$((fails+1)); echo "FGUARD $1 $([ "$2" = 1 ] && echo PASS || echo FAIL) $3"; }

[ -f "$LEDGER" ] && [ -f tools/refresh_run.sh ] || { rec env 0 "缺 $LEDGER 或 tools/refresh_run.sh"; echo "SUM fguard cases=$checks pass=$((checks-fails)) fail=$fails"; exit 2; }

rm -rf "$DST"; mkdir -p "$DST"
rsync -a --exclude '.git' --exclude 'publish' --exclude '_tools' "$ROOT/" "$DST/"
ln -sfn "$ROOT/_tools" "$DST/_tools"
cd "$DST"

# 基线 urls.tsv：直接取台账现役 7 条（正例必须能过）
awk -F'\t' '!/^#/ && NF>=3 {print $1"\t"$3}' "$LEDGER" > /tmp/fg_ok.tsv
n=$(grep -c . /tmp/fg_ok.tsv)
rec baseline_n $([ "$n" = 7 ] && echo 1 || echo 0) "rows=$n"

run_case() { # name expect_rc keyword file
  local out rc
  out=$(bash tools/refresh_run.sh finish --urls "$4" --dry-run 2>&1); rc=$?
  if [ "$2" = 0 ]; then
    [ "$rc" = 0 ] && rec "$1" 1 "rc=0" || rec "$1" 0 "rc=$rc $(echo "$out" | tail -1)"
  else
    if [ "$rc" != 0 ] && echo "$out" | grep -q "$3"; then
      rec "$1" 1 "rc=$rc hit='$3'"
    else
      rec "$1" 0 "rc=$rc miss='$3' $(echo "$out" | tail -1)"
    fi
  fi
}

run_case accept 0 "" /tmp/fg_ok.tsv

# 正例 2：不含 fast 的 6 行也要能过——fast 在 build 批里传不了（那一份还嵌着旧 app/boot 链），
# 改成 finish 之后由 fastpost 补；所以 finish 必须接受「6 行 + fast 缺」
grep -v '^fast' /tmp/fg_ok.tsv > /tmp/fg_nofast.tsv
n2=$(grep -c . /tmp/fg_nofast.tsv)
rec baseline_nofast $([ "$n2" = 6 ] && echo 1 || echo 0) "rows=$n2"
run_case accept_nofast 0 "" /tmp/fg_nofast.tsv

# 负例 1：少一个 key（删 boot）
grep -v '^boot' /tmp/fg_ok.tsv > /tmp/fg_miss.tsv
run_case miss_key 1 'KEY 不齐' /tmp/fg_miss.tsv

# 负例 2：多一个 key
cp /tmp/fg_ok.tsv /tmp/fg_extra.tsv && printf 'ghost\thttps://aka.doubaocdn.com/s/GHOST000\n' >> /tmp/fg_extra.tsv
run_case extra_key 1 'KEY 不齐' /tmp/fg_extra.tsv

# 负例 3：把 app 换成非 aka 域
sed 's#^app\t.*#app\thttps://example.com/s/abc?gz=1#' /tmp/fg_ok.tsv > /tmp/fg_host.tsv
run_case bad_host 1 '不是 aka 短链' /tmp/fg_host.tsv

# 负例 4：app 丢了 ?gz=1（上传的是 gz，URL 不带标记 = 浏览器拿到二进制乱码）
sed 's#^app\t\(.*\)?gz=1#app\t\1#' /tmp/fg_ok.tsv > /tmp/fg_nogz.tsv
run_case app_no_gz 1 '必须带 ?gz=1' /tmp/fg_nogz.tsv

# 负例 5：fast 反而带上 ?gz=1（明文件不该有）
sed 's#^fast\t\(.*\)#fast\t\1?gz=1#' /tmp/fg_ok.tsv > /tmp/fg_fastgz.tsv
run_case fast_has_gz 1 '不该带 ?gz=1' /tmp/fg_fastgz.tsv

# 负例 6：坏行（只有 key 没有 url）
cp /tmp/fg_ok.tsv /tmp/fg_bad.tsv && printf 'orphan\n' >> /tmp/fg_bad.tsv
run_case bad_line 1 '坏行\|KEY 不齐\|IndexError' /tmp/fg_bad.tsv

# 负例 7：文件不存在
run_case no_file 1 '不存在' /tmp/fg_nope_$$.tsv

# 正例 2：--dry-run 不许改仓库文件（cdn.json / 台账 / version.json 哈希不变）
H0=$(cat cdn.json fast-bundle.json version.json "$LEDGER" | md5sum | cut -d' ' -f1)
bash tools/refresh_run.sh finish --urls /tmp/fg_ok.tsv --dry-run >/tmp/fg_dry.log 2>&1
H1=$(cat cdn.json fast-bundle.json version.json "$LEDGER" | md5sum | cut -d' ' -f1)
rec dry_no_write $([ "$H0" = "$H1" ] && echo 1 || echo 0) "h0=${H0:0:8} h1=${H1:0:8}"

cd "$ROOT"
[ "$KEEP" = 1 ] || rm -rf "$DST"
echo "SUM fguard cases=$checks pass=$((checks-fails)) fail=$fails"
[ "$fails" = 0 ] || exit 3
