#!/usr/bin/env bash
# env_hook.sh —— 本项目唯一的环境入口。
# 为什么必须显式 source：2027-01-01 实测本机 `bash -c`（非 login、非交互，Agent 工具调用就是这种形态）
#   既不读 /etc/bash.bashrc，也不读 /etc/profile.d/*.sh；只有 `bash -lc` 走 profile.d、`bash -ic` 走 bash.bashrc。
#   所以任何「靠 shell 钩子自动生效」的假设在本机都不成立，脚本必须自己 source 这一行。
# 用法（每个会写文件/打时间戳的脚本开头）：
#   . "$(dirname "$0")/env_hook.sh"
[ -n "${BHARAT_ENV_HOOK:-}" ] && return 0 2>/dev/null
BHARAT_ENV_HOOK=1
export BHARAT_ENV_HOOK
: "${TZ:=Asia/Shanghai}"; export TZ          # 日志/文件名一律北京时间
: "${LANG:=C.UTF-8}"; export LANG LC_ALL=C.UTF-8
export PYTHONIOENCODING=utf-8
umask 022
return 0 2>/dev/null || true
