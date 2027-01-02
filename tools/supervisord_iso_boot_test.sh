#!/bin/bash
# supervisord_iso_boot_test.sh —— 用「隔离的第二个 supervisord 实例」证明：
#   真启动时，主 conf 的 include 能从稳定目录读到 bharat-alive 定义，并把进程拉起来。
# 为什么不用 reread 就够了：reread 是让同一个进程重读配置，等价但毕竟没走「进程冷启动」那条路。
# 为什么敢起第二个实例不碰生产：
#   ① socket / pidfile / logfile 全换到 /tmp，不抢生产的 /var/run/supervisor.sock；
#   ② include 只留「稳定目录」这一行，平台那些 program（nginx/jupyter/code_server…）一个都不加载，不抢端口；
#   ③ 把 command 换成 /bin/sleep 60 —— 只验「读到定义 + 能拉起」，不去跑真的 35 条网络体检，
#      避免和生产里的 alive_watch 抢同一份 alive_watch.log；
#   ④ 一拿到结论立刻 shutdown 并删临时文件。
# A/B 两档：A=include 指稳定目录（应看到 bharat-alive RUNNING）；B=include 指 /opt/gem/supervisord（平台清空后应 0 program）。
set -uo pipefail
ROOT=/home/user/Doubao/chats/38459493251114242/bharat-site
MAIN=/opt/gem/supervisord.conf
STABLE=/home/user/bharat_alive/supervisord-extra
TMP=/tmp/sv_iso_test.$$
mkdir -p "$TMP"
E1=0

mk() {  # $1=输出 conf  $2=include 行内容  $3=后缀
  local out=$1 inc=$2 tag=$3
  python3 - "$MAIN" "$out" "$inc" "$tag" <<'PY'
import sys, re
src, dst, inc, tag = sys.argv[1:5]
keep = []
skip = False
for line in open(src, encoding="utf-8"):
    s = line.strip()
    if s.startswith("[") and not s.startswith("[include]"):
        skip = False
    if s.startswith("[include]"):
        skip = True
        keep.append("[include]\n"); keep.append("files=%s\n" % inc); continue
    if skip:
        continue
    keep.append(line)
txt = "".join(keep)
# 隔离：socket/pid/log 换到 /tmp；去掉 user=root 与 chown（当前用户不是 root，setuid 会失败）
txt = txt.replace("file=/var/run/supervisor.sock", "file=/tmp/sv_iso_%s.sock" % tag)
txt = txt.replace("serverurl=unix:///var/run/supervisor.sock", "serverurl=unix:///tmp/sv_iso_%s.sock" % tag)
txt = re.sub(r"^chown=.*$", "", txt, flags=re.M)
txt = re.sub(r"^user=root$", "", txt, flags=re.M)
txt = re.sub(r"^nodaemon=.*$", "nodaemon=false   # 主 conf 是 nodaemon=true（平台前台跑），隔离实例必须 daemonize，否则脚本会卡在它身上", txt, flags=re.M)
txt = re.sub(r"^pidfile=.*$", "pidfile=/tmp/sv_iso_%s.pid" % tag, txt, flags=re.M)
txt = re.sub(r"^logfile=.*$", "logfile=/tmp/sv_iso_%s.log" % tag, txt, flags=re.M)
open(dst, "w", encoding="utf-8").write(txt)
PY
  # 把 program 里的 command 换成 sleep 60，只验拉起不跑真体检
  python3 - "$out" <<'PY'
import sys, re
p = sys.argv[1]
t = open(p, encoding="utf-8").read()
t = re.sub(r"^command=.*$", "command=/bin/sleep 60", t, flags=re.M)
open(p, "w", encoding="utf-8").write(t)
PY
}

run_case() {  # $1=名字 $2=conf
  local name=$1 conf=$2
  if ! grep -qE '^serverurl=unix:///tmp/sv_iso_' "$conf"; then
    echo "ABORT [$name] serverurl 未隔离，拒绝触碰生产 socket: $(grep -E '^serverurl=' "$conf")"
    echo "0|ABORT"; return 9
  fi
  echo "-- [$name] conf=$conf" >&2
  grep -A2 '^\[include\]' "$conf" | sed 's/^/   /' >&2
  /usr/bin/supervisord -c "$conf" 2>&2
  local i st
  for i in 1 2 3 4 5 6 7 8; do sleep 1; st=$(/usr/bin/supervisorctl -c "$conf" status 2>&1 | tr '\n' ' '); case "$st" in *RUNNING*) break ;; esac; done
  echo "   status=[$st]" >&2
  local n; n=$(/usr/bin/supervisorctl -c "$conf" status 2>&1 | grep -c 'bharat-alive')
  echo "   programs_named_bharat_alive=$n" >&2
  echo "$n|$st"
  /usr/bin/supervisorctl -c "$conf" shutdown >/dev/null 2>&1
}

echo "# supervisord 隔离实例冷启动测试 $(date '+%F %T')  host=$(hostname)  uptime=$(cut -d' ' -f1 /proc/uptime)s"
echo "== 前提"
echo "stable_conf=$(ls "$STABLE"/bharat-alive.conf 2>/dev/null || echo MISSING)"
echo "gem_conf=$(ls /opt/gem/supervisord/bharat-alive.conf 2>/dev/null || echo MISSING)"

echo "== A 档：include 只指稳定目录（期望读到并拉起）"
mk "$TMP/a.conf" "$STABLE/*.conf" a
ra=$(run_case A "$TMP/a.conf")
if [ "${ra%%|*}" -ge 1 ] && [[ "${ra#*|}" == *RUNNING* ]]; then echo "PASS A read_and_started"; else echo "FAIL A got=[$ra]"; E1=$((E1+1)); fi

echo "== B 档：include 只指一个空目录（等价平台清空后，期望 0 program 且实例本身起得来）"
mkdir -p "$TMP/empty"
mk "$TMP/b.conf" "$TMP/empty/*.conf" b
rb=$(run_case B "$TMP/b.conf")
if [ "${rb%%|*}" -eq 0 ] && [[ "${rb#*|}" != *"no such file"* ]]; then echo "PASS B empty_as_expected"; else echo "FAIL B got=[$rb]"; E1=$((E1+1)); fi

echo "== 收尾：确认生产实例没被碰"
/usr/bin/supervisorctl -c "$MAIN" status bharat-alive 2>&1 | head -1
echo "SUM fail=$E1"
rm -rf "$TMP"
[ "$E1" -eq 0 ] && echo "RESULT PASS" || echo "RESULT FAIL"
exit $([ "$E1" -eq 0 ] && echo 0 || echo 3)
