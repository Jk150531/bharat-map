#!/usr/bin/env bash
# install_alive_guard_extra.sh —— 把看护自愈钩子从「只认 user 的 login shell」扩到系统级触发面
#
# 为什么还要扩：~/.profile 只覆盖 `bash -lc`（login shell）且只覆盖 user 这一个账号。
#   实测容器 13:04 起来、supervisord 13:09:14 才起（平台在这 5 分钟里重置了
#   /opt/gem/supervisord/bharat-alive.conf），之后到 13:10 才有第一条命令 → 看护空窗 6 分钟。
#   触发面越少，空窗越长。这里补两层，都是幂等的：
#     ① /etc/profile.d/zz-bharat-alive-guard.sh —— 所有 login shell（含 root、含 su/sudo -i、含其他账号）
#     ② /etc/bash.bashrc 末尾追加一块 —— 交互式 shell
# 不改任何既有文件内容，只追加带标记的块；重复跑打印 ALREADY-INSTALLED。
# 需要 root（本机 sudo -n 可用）。
set -euo pipefail
ROOT="/home/user/Doubao/chats/38459493251114242/bharat-site"
GUARD="$ROOT/tools/alive_guard.sh"
MARK="bharat-alive-guard"
LINE="if [ -x $GUARD ] && [ -z \"\${BH_GUARD:-}\" ]; then BH_GUARD=1 $GUARD >/dev/null 2>&1; fi"

if [ ! -x "$GUARD" ]; then echo "ERR guard_not_executable $GUARD" >&2; exit 3; fi

install_profile_d() {
  local f=/etc/profile.d/zz-bharat-alive-guard.sh
  if sudo grep -q "$MARK" "$f" 2>/dev/null; then
    echo "ALREADY-INSTALLED $f"; return 0
  fi
  local tmp; tmp="$(mktemp)"
  printf '%s\n%s\n' "# $MARK (profile.d): 容器重启会重置 /opt/gem，看护 program 随之消失；任何 login shell 第一条命令自动补种" "$LINE" > "$tmp"
  sudo install -m 0644 -o root -g root "$tmp" "$f"
  rm -f "$tmp"
  echo "INSTALLED $f"
}

install_bashrc() {
  local f=/etc/bash.bashrc
  if sudo grep -q "$MARK" "$f" 2>/dev/null; then
    echo "ALREADY-INSTALLED $f"; return 0
  fi
  printf '\n%s\n%s\n' "# $MARK (bashrc): 交互式 shell 也补种看护（静默/限流/加锁在 guard 内部）" "$LINE" \
    | sudo tee -a "$f" >/dev/null
  echo "INSTALLED $f"
}

install_profile_d
install_bashrc
echo "MARKERS profile.d=$(sudo grep -c "$MARK" /etc/profile.d/zz-bharat-alive-guard.sh 2>/dev/null || echo 0) bashrc=$(sudo grep -c "$MARK" /etc/bash.bashrc 2>/dev/null || echo 0)"
