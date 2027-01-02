#!/usr/bin/env bash
# 发布收口：deploy → verify → 上线快照，一条命令走完，任一段失败即停并给判读行。
# 为什么存在：2027-01-02 v394 真跑时「deploy → verify」和「拍 vN_post」靠人记，
# 漏了后者次日 preflight 就红。三段现在有固定顺序与判据，就不该再靠记。
#
#   bash tools/release_close.sh [--dry-run] [--msg "提交说明"] [--skip-deploy]
#   快照名恒为 v<BUILDNO>_post（preflight 按 build 找当前版快照，名字固定才好核）
# 退出码: 0 三段全过 / 3 某段判据没过 / 4 前置不满足（脏树、无 build）
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
DRY=0; MSG="publish: bharat $(date +%F)"; SKIP_DEPLOY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1; shift;;
    --msg) MSG="${2:-}"; shift 2;;
    --skip-deploy) SKIP_DEPLOY=1; shift;;
    *) echo "未知参数: $1" >&2; exit 2;;
  esac
done
CUR=$(grep -m1 -oE 'v[0-9]+' build_publish.py | head -1)
[ -n "$CUR" ] || { echo "FAIL 读不到 BUILDNO" >&2; echo "SUM release_close rc=4"; exit 4; }
N="${CUR#v}"; LABEL="v${N}_post"
echo "== release_close  build=$CUR  label=$LABEL  dry=$DRY"
DIRTY=$(git status --porcelain | wc -l | tr -d ' ')
if [ "$DIRTY" != 0 ]; then
  echo "FAIL 工作树脏 $DIRTY 项：收口提交必须落在干净树上（否则快照/镜像都代表不了线上）" >&2
  git status --porcelain | head -5 >&2
  echo "SUM release_close rc=4 dirty=$DIRTY"; exit 4
fi

rc=0
# 1/3 部署：只铺 publish/* 到 Pages 根，不改工作树
if [ "$SKIP_DEPLOY" = 1 ]; then
  echo "-- 1/3 deploy 跳过（--skip-deploy）"
elif [ "$DRY" = 1 ]; then
  echo "-- 1/3 [dry] bash deploy_pages.sh \"$MSG\""
else
  echo "-- 1/3 deploy"
  if bash deploy_pages.sh "$MSG" > /tmp/close_deploy.log 2>&1; then
    echo "   deploy ok: $(grep -cE '^' /tmp/close_deploy.log) 行日志 /tmp/close_deploy.log"
  else
    echo "FAIL deploy（日志尾）:" >&2; tail -5 /tmp/close_deploy.log >&2; rc=3
  fi
fi

# 2/3 线上对账：9 项，只认 SUM vlive checks=N pass=N fail=0
if [ "$rc" = 0 ]; then
  if [ "$DRY" = 1 ]; then
    echo "-- 2/3 [dry] python3 tools/verify_live.py"
  else
    echo "-- 2/3 verify_live"
    python3 tools/verify_live.py > /tmp/close_vlive.log 2>&1
    LINE=$(grep -E '^SUM vlive' /tmp/close_vlive.log | tail -1)
    echo "   ${LINE:-SUM vlive <缺失>}"
    case "$LINE" in *"fail=0"*) :;; *) echo "FAIL 线上对账没过（/tmp/close_vlive.log）" >&2; rc=3;; esac
  fi
fi

# 3/3 上线快照：幂等，重复跑自动跳过
if [ "$rc" = 0 ]; then
  echo "-- 3/3 postsnap --label $LABEL"
  if [ "$DRY" = 1 ]; then echo "   [dry] bash tools/refresh_run.sh postsnap"; else
    bash tools/refresh_run.sh postsnap 2>&1 | sed 's/^/   /' | tail -4
    out="${PIPESTATUS[0]}"
    [ "$out" = 0 ] || { echo "FAIL postsnap rc=$out" >&2; rc=3; }
  fi
fi
echo "SUM release_close build=$CUR rc=$rc deploy=$([ $SKIP_DEPLOY = 1 ] && echo skip || echo done) dry=$DRY"
exit "$rc"
