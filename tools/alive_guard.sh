#!/usr/bin/env bash
# alive_guard.sh —— 看护「重启即死」的开机自愈钩子
#
# 病根：/opt/gem/supervisord/bharat-alive.conf 会被平台在容器重启时重置掉，
#       于是 bharat-alive program 消失、进程 ERROR (no such process)，
#       一定要有人记得跑 alive_tick.sh 才回来。实测 12:10:42 与 12:41:38 两次重启各丢一次。
# 做法：不当启动脚本、不抢 cron，挂在 ~/.profile（login shell 会 source 它）——
#       容器重启后第一条命令（无论是人还是 Agent 敲的）就会把看护补回来。
# 约束：① 幂等，program 还活着就什么都不做；② 限流，120s 内只尝试一次；
#       ③ 静默，所有输出进 guard.log，不污染调用方 stdout；④ 加锁，并发 login shell 只跑一份。
set -uo pipefail
ROOT="/home/user/Doubao/chats/38459493251114242/bharat-site"
GDIR="/home/user/bharat_alive"
LOG="$GDIR/guard.log"
LOCK="$GDIR/guard.lock"
STAMP="$GDIR/guard.last"
SUP="/usr/bin/supervisorctl -c /opt/gem/supervisord.conf"
TTL=120

mkdir -p "$GDIR"
stamp_line() { echo "$(date '+%F %T') $*" >> "$LOG"; }

# 限流：上一次尝试距今不足 TTL 就退
if [ -f "$STAMP" ]; then
  age=$(( $(date +%s) - $(stat -c %Y "$STAMP") ))
  [ "$age" -lt "$TTL" ] && exit 0
fi

# 只认一条通道，避免并发 login shell 各跑一遍
exec 9>"$LOCK"
flock -n 9 || exit 0
touch "$STAMP"

status="$($SUP status bharat-alive 2>&1 | head -1)"
case "$status" in
  *RUNNING*) exit 0 ;;                                   # 活着，不打扰
esac

if [ ! -x "$ROOT/tools/alive_tick.sh" ]; then
  stamp_line "GUARD skip=1 reason=alive_tick_missing"
  exit 0
fi

cd "$ROOT" || exit 0
out="$(timeout 150 bash tools/alive_tick.sh 2>&1)"
rc=$?
last="$(printf '%s\n' "$out" | grep -E 'ROUND|STATUS|CONF|pid' | tail -3 | tr '\n' ' ')"
stamp_line "GUARD revived rc=$rc before=[$status] $(printf '%s' "$last")"
exit 0
