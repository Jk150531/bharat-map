#!/bin/bash
# ============================================================================
# 【已废弃 DEPRECATED 2027-01-01】本机 60s 常驻补种线程活不过平台动作，仅作历史留存。
# 实测失效原因：平台周期性重写 /opt/gem 后会跑 supervisorctl update，把未登记程序连带停掉；
# 且 setsid nohup 裸后台进程活不过环境切换（切换后 ps 只剩表头）。
# 现役唯一有效机制：会话驱动 —— 每张卡跑一次 `bash tools/alive_tick.sh`
#   （cmp 仓库 conf 与 /opt/gem 副本 → 不一致 sudo cp + reread/update → status 非 RUNNING 就 start
#    → 前台跑 alive_watch.sh --rounds 1 并透出退出码）。
# 不要再用本脚本起常驻循环；引用它等于把「看护还在」建在一个已被证死的假设上。
# 原说明保留于下方，仅供追溯。
# ============================================================================
# alive_keeper.sh —— 看护的看护：/opt/gem 会被平台初始化脚本周期性重写（实测 05:01、05:15 两次把
# bharat-alive.conf 抹掉，容器 uptime 未归零，故不是容器重启），所以常驻配置必须由一个不受 /opt/gem 影响的
# 本机循环按分钟补种。纯本地操作，不访问外网，不受死代理影响。
# 用法：setsid nohup bash tools/alive_keeper.sh >/dev/null 2>&1 &
#      另支持 --once（自检/自证用）
ROOT=/home/user/Doubao/chats/38459493251114242/bharat-site
SRC=$ROOT/docs/supervisor/bharat-alive.conf
CONF=/opt/gem/supervisord/bharat-alive.conf
LOGDIR=/home/user/bharat_alive
LOG=$LOGDIR/keeper.log
PIDF=$LOGDIR/keeper.pid
CTL="/usr/bin/supervisorctl -c /opt/gem/supervisord.conf"
mkdir -p "$LOGDIR"

plant_conf() {   # 只在缺失/内容不一致时重种，避免无谓 reread
  if [ ! -f "$CONF" ] || ! cmp -s "$SRC" "$CONF"; then
    sudo cp "$SRC" "$CONF" 2>/dev/null || return 1
    REASON="conf-replant"
    $CTL reread >/dev/null 2>&1
    $CTL update >/dev/null 2>&1
    return 0
  fi
  return 0
}

check_once() {
  REASON="none"
  plant_conf || { echo "$(date '+%F %T') REASON=plant-failed"; return 1; }
  st=$($CTL status bharat-alive 2>&1)
  case "$st" in
    *RUNNING*|*STARTING*) : ;;
    *) $CTL start bharat-alive >/dev/null 2>&1; sleep 2; REASON="start"; st=$($CTL status bharat-alive 2>&1) ;;
  esac
  echo "$(date '+%F %T') KEEP reason=$REASON status=${st#bharat-alive  }" >> "$LOG"
  case "$st" in *RUNNING*) return 0 ;; *) return 1 ;; esac
}

if [ "${1:-}" = "--once" ]; then check_once; echo "$(date '+%F %T') ONCE_END rc=$?" >> "$LOG"; exit $?; fi

# 防双开
if [ -f "$PIDF" ] && kill -0 "$(cat "$PIDF" 2>/dev/null)" 2>/dev/null; then
  echo "$(date '+%F %T') ALREADY pid=$(cat "$PIDF")"; exit 0
fi
echo $$ > "$PIDF"
echo "$(date '+%F %T') KEEPER start pid=$$" >> "$LOG"
trap 'echo "$(date "+%F %T") KEEPER exit pid=$$" >> "$LOG"; rm -f "$PIDF"; exit 0' INT TERM
while :; do
  check_once
  sleep 60
done
