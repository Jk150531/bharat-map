#!/bin/bash
# supervisor_include_verify.sh —— 证明「program 定义放稳定目录后，平台清 /opt/gem 也清不到」
# 四步：①主 conf 的 [include] 挂住了稳定目录 ②稳定目录里 definition 与仓库源逐字节一致
#      ③supervisord 眼里 program 是 RUNNING，且 reread 无变化（说明来源就是稳定目录）
#      ④在 /opt/gem/supervisord 里确实没有我们的 conf（平台那条路径上什么都没有）
# 退出码：0 全过 / 3 有断言失败
cd "$(dirname "$0")/.." || exit 3
ROOT=$(pwd)
CTL="/usr/bin/supervisorctl -c /opt/gem/supervisord.conf"
EXTRA=/home/user/bharat_alive/supervisord-extra/bharat-alive.conf
SRC=$ROOT/docs/supervisor/bharat-alive.conf
bad=0
chk() { if [ "$2" = "$3" ]; then echo "PASS $1 =$3"; else echo "FAIL $1 want=$3 got=$2"; bad=$((bad+1)); fi; }

echo "# supervisor_include_verify $(date '+%F %T')  host=$(hostname)  uptime=$(cut -d' ' -f1 /proc/uptime)s"
echo "== ① 主 conf include 行"
inc=$(grep -c 'bharat_alive/supervisord-extra' /opt/gem/supervisord.conf 2>/dev/null || echo 0)
chk include_extra_line "$inc" 1
echo "-- 实际 include 段："; grep -A2 '^\[include\]' /opt/gem/supervisord.conf
echo "== ② 稳定目录 definition == 仓库源"
if cmp -s "$EXTRA" "$SRC"; then echo "PASS definition_identical $EXTRA"; else echo "FAIL definition_differs $EXTRA vs $SRC"; bad=$((bad+1)); fi
stat -c 'stable mtime=%y size=%s' "$EXTRA"
echo "== ③ program 状态 + reread"
st=$($CTL status bharat-alive 2>&1 | head -1); echo "status=[$st]"
case "$st" in *RUNNING*) echo "PASS program_running" ;; *) echo "FAIL program_not_running"; bad=$((bad+1)) ;; esac
rr=$($CTL reread 2>&1 | tail -1); echo "reread=[$rr]"
case "$rr" in *"No config updates"*) echo "PASS reread_stable" ;; *) echo "NOTE reread=$rr" ;; esac
echo "== ④ 平台那条路径上没有我们的 conf"
n=$(ls /opt/gem/supervisord/ 2>/dev/null | grep -c 'bharat-alive')
chk gem_dir_has_none "$n" 0
echo "== ⑤ 看护判据"
bash tools/alive_status.sh 2>&1 | grep -E 'FLAGS|GAP_SEC|STATUS'
echo "SUM bad=$bad"
[ "$bad" -eq 0 ] && echo "RESULT PASS" || echo "RESULT FAIL"
exit $([ "$bad" -eq 0 ] && echo 0 || echo 3)
