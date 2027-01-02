#!/usr/bin/env bash
# install_alive_guard.sh —— 把看护自愈钩子装进 ~/.profile（幂等，可反复跑）
# 为什么挂在 ~/.profile：容器重启会重置 /opt/gem，bharat-alive program 随之消失；
# 而 login shell（bash -lc）一定会 source ~/.profile，所以重启后第一条命令就能把看护补回来。
set -euo pipefail
P="$HOME/.profile"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BLOCK='# bharat-alive-guard: 容器重启会重置 /opt/gem，看护 program 会消失；第一条 login shell 自动补种（静默、限流、加锁）'
LINE="if [ -x $ROOT/tools/alive_guard.sh ] && [ -z \"\${BH_GUARD:-}\" ]; then BH_GUARD=1 $ROOT/tools/alive_guard.sh >/dev/null 2>&1; fi"
touch "$P"
if grep -q 'bharat-alive-guard' "$P"; then
  echo "ALREADY-INSTALLED $P"
else
  printf '\n%s\n%s\n' "$BLOCK" "$LINE" >> "$P"
  echo "INSTALLED $P"
fi
grep -c 'bharat-alive-guard' "$P" | sed 's/^/marker_lines=/'
bash -lc 'echo verify_login_shell_ok' >/dev/null 2>&1 && echo "VERIFY login_shell_ok"
