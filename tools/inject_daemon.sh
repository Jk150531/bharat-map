#!/bin/bash
# inject_daemon.sh —— 把 503 回归接成常驻周期任务（supervisord 托管，默认每 6h 一轮）。
# 为什么不是 cron：本机 systemctl offline、无 cron 守护进程，只能用项目既有的 supervisor 体系
# （/opt/gem/supervisord.conf 的 [include] 挂 /home/user/bharat_alive/supervisord-extra/）。
# 每轮：跑 tools/inject_regress.sh（冷+暖）→ 结果追进 docs/inject_history.tsv（脚本自己写）→ 摘要落 $OUT。
# 每轮带硬超时（默认 1800s）：playwright 撞 Pages 503 / ERR_EMPTY_RESPONSE 会无限等，超时即杀并记 rc=124,
# 避免整条链静默卡死（状态文件冻结、家机只能等 8h 才报 STALE）。
# 用法：bash tools/inject_daemon.sh [--interval 21600] [--once]
# 环境变量：BHARAT_INJECT_TIMEOUT（每轮秒数上限，默认 1800）、BHARAT_INJECT_LOG（摘要日志，默认 /home/user/bharat_alive/inject_watch.log）
ROOT=/home/user/Doubao/chats/38459493251114242/bharat-site
OUT=${BHARAT_INJECT_LOG:-/home/user/bharat_alive/inject_watch.log}
TO=${BHARAT_INJECT_TIMEOUT:-1800}
INT=21600
ONCE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --interval) INT="$2"; shift 2;;
    --once) ONCE=1; shift;;
    *) shift;;
  esac
done
mkdir -p "$(dirname "$OUT")"
cd "$ROOT" || exit 1
while :; do
  TS=$(date '+%Y-%m-%d %H:%M:%S')
  echo "=== $TS start (interval=${INT}s) ===" >> "$OUT"
  timeout -k 30 "$TO" bash tools/inject_regress.sh > /tmp/inject_regress_$$.out 2>&1
  RC=$?
  grep -a '^SUM ' /tmp/inject_regress_$$.out | tail -1 >> "$OUT"
  if [ "$RC" = "124" ] || [ "$RC" = "137" ]; then
    echo "=== $(date '+%Y-%m-%d %H:%M:%S') rc=$RC TIMEOUT(${TO}s) 本轮作废(无台账行) ===" >> "$OUT"
  else
    echo "=== $(date '+%Y-%m-%d %H:%M:%S') rc=$RC ===" >> "$OUT"
  fi
  # 短链到期预判：36 条 aka 短链 ttl=7，到期日死数，靠人记"01-06 复跑/01-07 刷链"必漏 → 每轮落 json 跟着推 Pages
  bash tools/cdn_tick.sh >> "$OUT" 2>&1 || echo "cdn_tick rc=$?" >> "$OUT"
  # 跨机可视：把最近一轮结果发到 Pages 根（家机直连 github.com/raw 全 000，只有 *.github.io 通）
  bash tools/push_inject_status.sh >> "$OUT" 2>&1 || echo "push_inject_status rc=$?" >> "$OUT"
  rm -f /tmp/inject_regress_$$.out
  [ "$ONCE" = "1" ] && exit "$RC"
  sleep "$INT"
done
