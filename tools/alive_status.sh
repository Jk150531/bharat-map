#!/bin/bash
# alive_status.sh —— 一条命令回答「看护现在到底活没活」，只读，不改任何状态。
# 用法：bash tools/alive_status.sh
# 自证可用环境变量覆盖：ALIVE_SRC/ALIVE_CONF/ALIVE_LOG/ALIVE_PROC_OVERRIDE（都只在自测里用）
# 退出码：0 一切正常 / 3 conf 与 /opt/gem 副本不一致 / 4 bharat-alive 非 RUNNING / 5 日志超期(>2h 无 ROUND) / 2 环境异常
# 270101 12:16 修：容器重启会把「重启前最后一轮」当成「看护停摆」，AGE_SEC 直接飙到 3847s 看起来像掉线一小时。
# 现在用 /proc/uptime 取开机时刻：若 LAST_ROUND 早于开机时刻，判 REBOOT_DETECTED，超期判据改用 GAP_SEC（开机到现在的真实盲窗）。
# 自测可覆盖：ALIVE_UPTIME_SEC（伪造 uptime）、ALIVE_LOG（换日志）。
set -u
ROOT=/home/user/Doubao/chats/38459493251114242/bharat-site
SRC=${ALIVE_SRC:-$ROOT/docs/supervisor/bharat-alive.conf}
CONF=${ALIVE_CONF:-/home/user/bharat_alive/supervisord-extra/bharat-alive.conf}   # 270101 13:28：稳定目录（/opt/gem 那份会被平台清）
INCLUDE_OK=$(grep -c "bharat_alive/supervisord-extra" /opt/gem/supervisord.conf 2>/dev/null || echo 0)
LOG=${ALIVE_LOG:-/home/user/bharat_alive/alive_watch.log}
f_conf=0; f_proc=0; f_stale=0

if [ ! -f "$SRC" ] || [ ! -f "$LOG" ]; then echo "STATUS ENV-ERR src_or_log_missing"; exit 2; fi

if [ -f "$CONF" ]; then
  if cmp -s "$SRC" "$CONF"; then echo "CONF ok $(stat -c%s "$CONF")B $(sha256sum "$CONF" | cut -c1-12)"; else echo "CONF DRIFT src=$(sha256sum "$SRC"|cut -c1-12) inst=$(sha256sum "$CONF"|cut -c1-12)"; f_conf=1; fi
  echo "CONF_MTIME $(date -r "$CONF" '+%Y-%m-%d %H:%M:%S')"
else
  echo "CONF MISSING $CONF"; f_conf=1
fi

st=${ALIVE_PROC_OVERRIDE:-$(sudo /usr/bin/supervisorctl -c /opt/gem/supervisord.conf status bharat-alive 2>&1 | tr -s ' ')}
echo "PROC $st"
case "$st" in *RUNNING*) ;; *) f_proc=1;; esac

now=$(date +%s)
if [ -n "${ALIVE_UPTIME_SEC:-}" ]; then up=$ALIVE_UPTIME_SEC
else up=$(awk '{printf "%d", $1}' /proc/uptime 2>/dev/null); up=${up:-0}; fi
boot_e=$(( now - up ))
echo "BOOT $(date -d "@$boot_e" '+%Y-%m-%d %H:%M:%S') (uptime ${up}s)"

last=$(grep -a "ROUND" "$LOG" | tail -1)
lt=$(echo "$last" | grep -oE '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}')
echo "LAST_ROUND $last"
gap=NA
if [ -n "$lt" ]; then
  lt_e=$(date -d "$lt" +%s)
  age=$(( now - lt_e )); gap=$age
  echo "AGE_SEC $age"
  if [ "$lt_e" -lt "$boot_e" ]; then
    gap=$(( now - boot_e ))
    echo "REBOOT_DETECTED last_round_before_boot=1 blind_after_boot=${gap}s"
  fi
  echo "GAP_SEC $gap"
  [ "$gap" -gt 7200 ] && { echo "STALE 超过 2h 没有 ROUND（看护大概率已被平台连带停掉，跑 alive_tick.sh 补种）"; f_stale=1; }
else
  echo "AGE_SEC NA"; echo "GAP_SEC NA"; f_stale=1
fi
# 严重度优先级：进程挂了(4) > 配置漂移/缺失(3) > 日志超期(5) > 全好(0)；三项全打，只用一个退出码
if [ $f_proc -eq 1 ]; then rc=4; elif [ $f_conf -eq 1 ]; then rc=3; elif [ $f_stale -eq 1 ]; then rc=5; else rc=0; fi
echo "FLAGS conf=$f_conf proc=$f_proc stale=$f_stale"
echo "STATUS rc=$rc $([ $rc -eq 0 ] && echo ALL-OK || echo NEED-TICK)"
exit $rc
