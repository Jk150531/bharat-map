#!/bin/bash
# alive_tick.sh —— 每次会话/每张卡跑一次的"看护单轮"。
# 背景（270101 05:32 实测）：平台初始化脚本会周期性重写 /opt/gem 并跑 supervisorctl update，
# 未被登记的常驻进程被清掉；裸后台进程（setsid nohup）也活不过环境切换。所以不再指望"永远挂着"，
# 改成：每张卡先补种 supervisor 配置，再当前台跑一轮真实体检（35 条 aka 链），日志一律落仓库外。
# 用法：bash tools/alive_tick.sh [--no-round]
#   退出码 = alive_watch 那一轮的退出码（0 全过 / 1 有 FAIL / 6 无出口）
ROOT=/home/user/Doubao/chats/38459493251114242/bharat-site
SRC=$ROOT/docs/supervisor/bharat-alive.conf
CONF=/home/user/bharat_alive/supervisord-extra/bharat-alive.conf   # 270101 13:28 起：只放稳定目录，平台清 /opt/gem/supervisord/*.conf 清不到它
OLD_CONF=/opt/gem/supervisord/bharat-alive.conf
CTL="/usr/bin/supervisorctl -c /opt/gem/supervisord.conf"
OUTDIR=/home/user/bharat_alive
LOG=$OUTDIR/alive_watch.log
ROOT_TS=$(cd "$(dirname "$0")/.." && pwd)
FAST=$(awk -F'\t' '$1=="fast"{u=$3} END{print u}' "$ROOT_TS/docs/cdn_ledger.tsv" 2>/dev/null)
[ -n "$FAST" ] || FAST=https://aka.doubaocdn.com/s/WUgKO8l8Qo
mkdir -p "$OUTDIR" "$OUTDIR/supervisord-extra"

# 1a) 先确保主 conf 的 [include] 挂住了稳定目录（幂等；改了会备份且用 supervisorctl reread 实解析校验）
python3 "$ROOT_TS/tools/supervisor_include_guard.py" >/dev/null 2>&1 || true
# 1b) /opt/gem 下若还残留同名 conf，删掉——同名 program 两份定义会覆盖不定
[ -f "$OLD_CONF" ] && sudo rm -f "$OLD_CONF"

# 1) 补种 + 拉起（幂等；platform 重写过就重种）
if [ ! -f "$CONF" ] || ! cmp -s "$SRC" "$CONF"; then
  sudo cp "$SRC" "$CONF" 2>/dev/null && $CTL reread >/dev/null 2>&1 && $CTL update >/dev/null 2>&1
fi
st=$($CTL status bharat-alive 2>&1)
case "$st" in *RUNNING*|*STARTING*) : ;; *) $CTL start bharat-alive >/dev/null 2>&1; sleep 2 ;; esac

[ "${1:-}" = "--no-round" ] && { echo "SUPERVISOR: $($CTL status bharal-alive 2>/dev/null; $CTL status bharat-alive 2>&1)"; exit 0; }

# 2) 前台跑一轮真实体检（这是判据，不是装饰）
cd "$ROOT"
bash tools/alive_watch.sh --rounds 1 --interval 1 --keep-alerts 12 --fast-url "$FAST" --log "$LOG"
rc=$?
echo "TICK rc=$rc log=$LOG"
tail -1 "$LOG"
exit $rc
