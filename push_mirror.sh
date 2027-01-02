#!/usr/bin/env bash
# 把源码镜像推到 GitHub 的 src-mirror 分支。
# 为什么需要它：master 一直推不上去，远端报的是
#   remote: error: GH001: Large files detected
#   remote: pre-receive hook declined
# ——即历史里有 >100 MB 的 blob（data/person-bio.json 114 MB、data/persons.json 52 MB），
#    不是权限问题。整条 master 历史推不动，就改推一棵「当前源码树」的孤儿提交：
#    不含 .git 历史、不含 publish/、不含 node_modules、不含那两个大文件，约 29 MB。
# 用法：bash push_mirror.sh "vNNN"
set -euo pipefail
cd "$(dirname "$0")"
TAG="${1:-snapshot}"

export GIT_INDEX_FILE=/tmp/idx.src.$$
rm -f "$GIT_INDEX_FILE"
trap 'rm -f "$GIT_INDEX_FILE"' EXIT

git read-tree --empty
find . -path ./.git -prune -o -path ./publish -prune -o -path ./_tools/node_modules -prune -o -type f -print \
  | grep -v -e '/\.DS_Store$' -e '^./data/person-bio.json$' -e '^./data/persons.json$' \
  | sed 's|^\./||' > /tmp/srcfiles.$$
cat /tmp/srcfiles.$$ | xargs git add -f --
tree=$(git write-tree)
commit=$(echo "$TAG 源码镜像（排除 publish/、node_modules、data/person-bio.json、data/persons.json）" | git commit-tree "$tree")
git update-ref refs/heads/src-mirror "$commit"
echo "tree=$tree commit=$commit files=$(wc -l < /tmp/srcfiles.$$)"
git ls-tree -r --long "$commit" | awk '{s+=$4} END{printf "bytes=%d (%.1f MB)\n", s, s/1048576}'
# 每次都是新的孤儿提交（与上次无共同祖先），必须 -f；该分支只用来做源码异地快照。
git push -f origin src-mirror
rm -f /tmp/srcfiles.$$
git ls-remote origin refs/heads/src-mirror
