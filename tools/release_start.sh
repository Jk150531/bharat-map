#!/usr/bin/env bash
# 发版起跑器：把「先打快照还是先改版号」这个顺序钉死在脚本里，人不用记。
#
# 为什么需要它：refresh_run.sh build 的第 2/5 步**自己会升版号**，所以发版日不要手改那 5 处；
# 而 1b/5 的快照闸比的是「当前 BUILDNO vs 快照 BUILDNO」——一旦先手改了版号（哪怕只是改
# build_publish.py 里的 BUILDNO），闸就会拿 v394 去找 v394 的快照，必然判红，整条链卡死。
# 正确顺序只有一条：工作树干净 → 当前版(vN)的快照就位 → build 内部升版号。
#
# 用法：
#   bash tools/release_start.sh --build v394            # 真跑：查干净 → 备快照 → build
#   bash tools/release_start.sh --build v394 --dry-run  # 演练：只到 build --dry-run
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"

NEW=""; DRY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --build)   NEW="${2:-}"; shift ;;
    --dry-run) DRY=1 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
  shift
done

CUR="$(grep -m1 '^BUILDNO' build_publish.py | sed 's/.*"\(v[0-9]*\)".*/\1/')"
NEW="${NEW:-v$(( ${CUR#v} + 1 ))}"
echo "== release_start  cur=$CUR -> new=$NEW  dry=$DRY  root=$ROOT"

# 1) 工作树必须干净：drill 的 git_clean 会拦，但拦在 build 里已经跑了半程，先在这里挡。
DIRTY="$(git status --porcelain | wc -l | tr -d ' ')"
if [ "$DIRTY" != 0 ]; then
  echo "FAIL 工作树脏 $DIRTY 项，先 commit 再起跑：" >&2
  git status --porcelain | head -5 >&2
  echo "SUM release_start rc=4 dirty=$DIRTY"; exit 4
fi

# 2) 回滚快照：只要「$CUR 版 + publish 三件字节与当前树全同」的快照已经存在，就不重复打
#    （同版快照堆一堆只会让后来的人分不清哪份是真退路）。
python3 tools/preflight_release.py --no-expiry > /tmp/release_start_preflight.log 2>&1
SNAP_LINE="$(grep -E '回滚快照' /tmp/release_start_preflight.log | head -1)"
if echo "$SNAP_LINE" | grep -q 'PASS'; then
  echo "-- 2/4 快照就位，跳过：$SNAP_LINE"
else
  echo "-- 2/4 当前版没有可用快照，现在打 ${CUR}_pre-${NEW}"
  if [ "$DRY" = 1 ]; then
    echo "  [dry] bash tools/refresh_rollback.sh snapshot --label ${CUR}_pre-${NEW}"
  else
    bash tools/refresh_rollback.sh snapshot --label "${CUR}_pre-${NEW}" | tail -2 || {
      echo "FAIL snapshot 失败" >&2; echo "SUM release_start rc=4"; exit 4; }
  fi
fi

# 3) build：1/5 drill、1b/5 preflight 自动跑，2/5 由脚本自己升版号（别再手改）。
echo "-- 3/4 build"
if [ "$DRY" = 1 ]; then
  bash tools/refresh_run.sh build --build "$NEW" --dry-run
else
  bash tools/refresh_run.sh build --build "$NEW"
fi
RC=$?

# 4) 下一步清单（只打印，不动网络）
if [ "$RC" = 0 ]; then
  echo "-- 4/4 后续（发版日按这个顺序，别跳）"
  cat <<NEXT
   upload 6 件：清单以上面 build 打出的「上传清单」表为准（key/file/bytes/md5/gz，
                6 件 build 批 + fast 后置；别拿旧台账手拼）
   python3 tools/urls_from_ledger.py --set <key>=<url> ...       # 36 条，只覆盖本轮重传件
   bash tools/refresh_run.sh finish --urls /tmp/urls.tsv         # rc=3 是预期（Pages 裸 URL 假红）
   python3 make_fast.py ; upload publish/fast.html ; bash tools/refresh_run.sh fastpost
   bash deploy_pages.sh ; python3 tools/verify_live.py
NEXT
fi
echo "SUM release_start cur=$CUR new=$NEW dry=$DRY rc=$RC"
[ "$RC" = 0 ] || exit "$RC"
