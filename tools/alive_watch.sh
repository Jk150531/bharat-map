#!/usr/bin/env bash
# 站点存活看护：按间隔跑 health_check（三入口）+ link_check（35 条 aka 链），逐轮落一行 SUM
# 用法: alive_watch.sh [--interval 秒=7200] [--rounds 轮数=0 无限] [--fast-url URL] [--log 路径]
# 注意: 本容器里**不能挂后台**——setsid nohup 起的进程在工具调用结束即被回收(实测 pid 2115 消失、日志停在 ROUND 1)，
#       tmux 会话能活但**没有外网**(tmux 内 curl Pages/aka 均 http_code=000，同机前台=200)。
#       所以按卡跑 `--rounds 1` 前台执行；验证循环路径用 `--interval 15 --rounds 2`。
# 出网闸(v400): 每轮开跑前先探一次**独立端点**(Pages version.json，不用 aka 短链)。判据只认 000:
#       拿到任何 HTTP 状态码(200/404/503 都算)证明有出口；只有 http_code=000 才写 NO-EGRESS 行并 exit 6，
#       **不写 ALERT、不落 health/link 日志**。v399 拿 aka 自己当探针是错的——短链过期返回 404 时会被
#       误判成"探测端无网"而把这个最该告警的场景静默掉。
# 告警轮转(v401): 告警三件(ALERT/health/link)最多留 --keep-alerts 份(默认 12，即 30min 一轮约 6h)；
#       超出的**最旧**那几份先打包成 docs/watch/archive/alert_<ts>_<pid>.tar.gz、校验 tar 清单条数后
#       才删原件，并在 docs/watch/ALERT_ROLLUP.tsv 留一行(时间戳/档名/原首批行)。不静默丢证据。
# 退出码: 0 全部轮 PASS / 1 末轮 FAIL(已落 ALERT) / 2 用法错 / 6 探测端无网(NO-EGRESS，非站点故障)
set -u
cd "$(dirname "$0")/.." || exit 2
ROOT="$(pwd)"
INTERVAL=7200; ROUNDS=0
# fast 短链唯一来源 = docs/cdn_ledger.tsv 的 fast 行（每周刷链都会换，硬编码必假红）
fast_from_ledger() {
  _f=$1
  _u=$(awk -F'\t' '$1=="fast"{u=$3} END{print u}' "$_f" 2>/dev/null)
  [ -n "$_u" ] || _u="https://aka.doubaocdn.com/s/WUgKO8l8Qo"
  printf '%s' "$_u"
}
FAST="$(fast_from_ledger "$ROOT/docs/cdn_ledger.tsv")"
PROBE="https://jk150531.github.io/bharat-map/version.json"   # 出网探针：独立于 aka 短链，任何状态码都算出网
EXP_ASOF=""                                                  # 短链到期预判的 --as-of（空=今天）
KEEP_ALERTS=12                                                # 告警三件保留份数，超出走 archive 归档
LOG="$ROOT/docs/watch/alive_watch.log"
while [ $# -gt 0 ]; do
  case "$1" in
    --interval) INTERVAL="$2"; shift 2;;
    --rounds) ROUNDS="$2"; shift 2;;
    --fast-url) FAST="$2"; shift 2;;
    --probe-url) PROBE="$2"; shift 2;;
    --keep-alerts) KEEP_ALERTS="$2"; shift 2;;
    --log) LOG="$2"; shift 2;;
    --exp-asof) EXP_ASOF="$2"; shift 2;;   # 仅回溯/负例用；默认今天
    *) echo "unknown arg $1" >&2; exit 2;;
  esac
done
mkdir -p "$(dirname "$LOG")"
probe_egress() {   # 0=有外网 1=无外网（拿到任何非 000 状态码即算有网；两次都是 000 才算无网）
  local c i
  for i in 1 2; do
    c=$(curl -s -o /dev/null -m 8 -w '%{http_code}' "$PROBE" 2>/dev/null); c=${c:-000}
    case "$c" in 000) [ "$i" -eq 1 ] && sleep 3;; *) printf '%s' "$c"; return 0;; esac
  done
  printf '%s' "$c"; return 1
}

rotate_alerts() {   # $1=保留份数；超额时把最旧的几份 ALERT+health+link 打包归档，校验后再删，留一行索引
  local keep="$1" dir="$ROOT/docs/watch" cnt excess a stamp f arcname n_in n_out
  local files=() list=/tmp/aw_old.$$
  cnt=$(ls -1 "$dir"/ALERT_*.txt 2>/dev/null | wc -l)
  [ "$cnt" -le "$keep" ] && return 0
  excess=$((cnt-keep))
  mkdir -p "$dir/archive"
  ls -1 "$dir"/ALERT_*.txt | sort | head -n "$excess" > "$list"
  while IFS= read -r a; do
    stamp=${a##*/ALERT_}; stamp=${stamp%.txt}
    files+=("./ALERT_$stamp.txt")
    [ -f "$dir/health_$stamp.log" ] && files+=("./health_$stamp.log")
    [ -f "$dir/link_$stamp.log" ] && files+=("./link_$stamp.log")
  done < "$list"
  arcname="alert_$(date +%Y%m%d_%H%M%S)_$$.tar.gz"
  ( cd "$dir" && tar -czf "archive/$arcname" "${files[@]}" ) || { echo "rotate: tar failed" >&2; rm -f "$list"; return 1; }
  n_in=${#files[@]}; n_out=$(tar -tzf "$dir/archive/$arcname" 2>/dev/null | wc -l)
  if [ "$n_out" -ne "$n_in" ]; then echo "rotate: tar verify $n_out != $n_in, keep originals" >&2; rm -f "$list"; return 1; fi
  while IFS= read -r a; do
    stamp=${a##*/ALERT_}; stamp=${stamp%.txt}
    printf '%s\t%s\t%s\n' "$stamp" "archive/$arcname" "$(head -1 "$a")" >> "$dir/ALERT_ROLLUP.tsv"
    rm -f "$a" "$dir/health_$stamp.log" "$dir/link_$stamp.log"
  done < "$list"
  echo "ROTATE archived=$n_in($excess alerts) keep=$keep" >&2
  rm -f "$list"; return 0
}
n=0; last_rc=0
while :; do
  n=$((n+1)); ts=$(date '+%F %T')
  pc=$(probe_egress) || { echo "$ts ROUND $n NO-EGRESS probe=$pc probe_url=$PROBE (探测端无外网，不写 ALERT)" >> "$LOG"; echo "RESULT NO-EGRESS probe=$pc probe_url=$PROBE" >&2; exit 6; }
  hlog="/tmp/aw_health_$$.log"; llog="/tmp/aw_link_$$.log"   # 每轮复用，避免污染仓库
  retry=0
  bash tools/health_check.sh >"$hlog" 2>&1; hrc=$?
  python3 tools/link_check.py --fast-url "$FAST" >"$llog" 2>&1; lrc=$?
  while { [ "$hrc" -ne 0 ] || [ "$lrc" -ne 0 ]; } && [ "$retry" -lt 2 ]; do
    retry=$((retry+1)); sleep $((retry*10))
    bash tools/health_check.sh >"$hlog.retry$retry" 2>&1; hrc=$?
    python3 tools/link_check.py --fast-url "$FAST" >"$llog.retry$retry" 2>&1; lrc=$?
    if [ "$hrc" -eq 0 ] && [ "$lrc" -eq 0 ]; then hlog="$hlog.retry$retry"; llog="$llog.retry$retry"; fi
  done
  sum=$(grep -a '^SUM ' "$llog" | tail -1)
  # 短链到期预判：TTL 剩 <=2 天就该刷链，不刷则站点白屏。这一步此前只在手工跑 cdn_expiry 时看到，
  # 看护 ROUND 行里没有，等于「到期没人管」——接进来后 exp 与 health/link 同级参与失败判定。
  elog="/tmp/aw_exp_$$.log"
  if [ -n "$EXP_ASOF" ]; then python3 tools/cdn_expiry.py --quiet --as-of "$EXP_ASOF" >"$elog" 2>&1; erc=$?
  else python3 tools/cdn_expiry.py --quiet >"$elog" 2>&1; erc=$?; fi
  esum=$(grep -a '^SUM ' "$elog" | tail -1); esum=${esum:-SUM exp=NA}
  # 到期不只喊一声：同时把「传哪几件、什么顺序、验什么」落成可照抄的计划文件，
  # 深夜报警时谁接手都能直接执行。生成失败不影响本轮判定（|| true）。
  if [ "$erc" -ge 3 ]; then
    _d=${EXP_ASOF:-$(date +%F)}
    _plan="$(dirname "$LOG")/refresh_plan_${_d}.md"
    python3 tools/refresh_plan.py --as-of "$_d" --out "$_plan" >/dev/null 2>&1 || true
    esum="$esum plan=$(basename "$_plan")"
  fi
  hl=$([ "$hrc" -eq 0 ] && echo PASS || echo FAIL); ll=$([ "$lrc" -eq 0 ] && echo PASS || echo FAIL)
  el=$([ "$erc" -eq 0 ] && echo PASS || echo FAIL)
  echo "$ts ROUND $n health=$hl($hrc) link=$ll($lrc) exp=$el($erc) retry=$retry $sum $esum" >> "$LOG"
  if [ "$hrc" -eq 0 ] && [ "$lrc" -eq 0 ] && [ "$erc" -eq 0 ]; then
    last_rc=0
  else
    last_rc=1
    stamp=$(date +%Y%m%d_%H%M%S)
    alert="$ROOT/docs/watch/ALERT_$stamp.txt"
    cp "$hlog" "$ROOT/docs/watch/health_$stamp.log"; cp "$llog" "$ROOT/docs/watch/link_$stamp.log"
    { echo "ts=$ts round=$n health_rc=$hrc link_rc=$lrc exp_rc=$erc retry=$retry"; echo "health_log=docs/watch/health_$stamp.log"; echo "link_log=docs/watch/link_$stamp.log"; echo "--- health ---"; cat "$hlog"; echo "--- link 失败行 ---"; grep -a -v '^OK ' "$llog" | head -20; echo "--- 短链到期 ---"; tail -3 "$elog"; } > "$alert"
    rotate_alerts "$KEEP_ALERTS"
  fi
  [ "$ROUNDS" -gt 0 ] && [ "$n" -ge "$ROUNDS" ] && break
  sleep "$INTERVAL"
done
exit "$last_rc"
