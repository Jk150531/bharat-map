#!/usr/bin/env bash
# 把当前 HEAD 树快照强推到 src-mirror 分支（源码镜像，剔除 publish/、_tools/node_modules/ 与两份大体积人物 json）
# 用法: bash tools/push_mirror.sh "提交说明" [父commit]
# 判据：commit= 有值 / ls-remote 与本地一致 / js/app.js 两端 sha12 相等 / excluded_hits=0
set -eu
MSG="${1:-mirror snapshot $(date +%Y-%m-%dT%H:%M:%S)}"
BR=src-mirror
cd "$(git rev-parse --show-toplevel)"

# 上次镜像 tip 作父提交，保住链（取不到就当根提交）
# 第二个参数可指定父提交（用于把误入 node_modules 的中间快照从链上摘掉）
FORCE_PARENT="${2:-}"
if [ -n "$FORCE_PARENT" ]; then PREV="$FORCE_PARENT"; else PREV=$(git ls-remote origin "refs/heads/$BR" | cut -f1); fi
PARENT=""
if [ -n "$PREV" ] && git cat-file -e "$PREV^{commit}" 2>/dev/null; then PARENT="-p $PREV"; fi

IDX=$(mktemp -u /tmp/mirror_idx.XXXXXX)
GIT_INDEX_FILE=$IDX git read-tree HEAD
GIT_INDEX_FILE=$IDX git rm -r -q --cached --ignore-unmatch publish data/person-bio.json data/persons.json _tools/node_modules >/dev/null 2>&1 || true
TREE=$(GIT_INDEX_FILE=$IDX git write-tree)
rm -f "$IDX"

C=$(GIT_AUTHOR_NAME=bharat-mirror GIT_AUTHOR_EMAIL=mirror@local \
    GIT_COMMITTER_NAME=bharat-mirror GIT_COMMITTER_EMAIL=mirror@local \
    git commit-tree "$TREE" $PARENT -m "$MSG")

git push -f -q origin "$C:refs/heads/$BR"

FILES=$(git ls-tree -r --name-only "$C" | wc -l)
HITS=$(git ls-tree -r --name-only "$C" | grep -cE '^(publish/|_tools/node_modules/|data/person-bio\.json|data/persons\.json)' || true)
REMOTE=$(git ls-remote origin "refs/heads/$BR" | cut -f1)
A=$(git cat-file -p "$C:js/app.js" | sha256sum | cut -c1-12)
L=$(sha256sum js/app.js | cut -c1-12)

echo "commit=$C"
echo "parent=${PREV:-none}"
echo "tree=$TREE files=$FILES excluded_hits=$HITS"
echo "remote=$REMOTE"
echo "app_sha12_mirror=$A app_sha12_local=$L"
if [ "$REMOTE" = "$C" ] && [ "$A" = "$L" ] && [ "$HITS" = "0" ]; then echo "MIRROR OK"; else echo "MIRROR FAIL"; exit 3; fi
