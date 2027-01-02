#!/bin/bash
# ensure_alive_supervisor.sh —— 容器重建后把存活看护装回 supervisord（幂等，可每次会话先跑一次）
# 背景：/opt/gem 会在容器重启时被重建，docs/supervisor/bharat-alive.conf 是唯一权威副本。
set -u
ROOT=/home/user/Doubao/chats/38459493251114242/bharat-site
CONF=/opt/gem/supervisord/bharat-alive.conf
SRC=$ROOT/docs/supervisor/bharat-alive.conf
CTL="/usr/bin/supervisorctl -c /opt/gem/supervisord.conf"
mkdir -p /home/user/bharat_alive
[ -f "$SRC" ] || { echo "ERR src conf missing: $SRC"; exit 2; }
if [ ! -f "$CONF" ]; then
  sudo cp "$SRC" "$CONF" || { echo "ERR cannot install $CONF"; exit 2; }
  echo "INSTALLED $CONF"
fi
$CTL reread >/dev/null 2>&1
$CTL update >/dev/null 2>&1
st=$($CTL status bharat-alive 2>&1)
echo "$st"
case "$st" in
  *RUNNING*) exit 0 ;;
  *STARTING*) exit 0 ;;
  *) $CTL start bharat-alive >/dev/null 2>&1; sleep 2; $CTL status bharat-alive; exit 0 ;;
esac
