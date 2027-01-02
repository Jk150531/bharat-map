#!/usr/bin/env bash
# 发布到 GitHub Pages：https://jk150531.github.io/bharat-map/
# 站点根 = 仓库 main 分支根目录（Pages 的 source 是 /）。所以站点产物直接铺到仓库根。
# 用法：bash deploy_pages.sh "提交说明"
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
MSG="${1:-publish: update bharat-map}"
WORK="${TMPDIR:-/tmp}/bharat-pages"
REMOTE="https://github.com/Jk150531/bharat-map.git"

# 1) 仓库工作副本（浅克隆，只留 main）
if [ ! -d "$WORK/.git" ]; then
  rm -rf "$WORK"
  git clone --depth 1 "$REMOTE" "$WORK" -q
fi
cd "$WORK"
git fetch -q origin main
git reset -q --hard origin/main

# 2) 站点产物铺到根：入口页、清单、图标、底图、运行期 JSON
cp "$ROOT/publish/index.html" "$WORK/index.html"
# 秒开入口也放一份到 Pages：aka 短链 7 天就过期，分享出去的 /fast.html 要能永久打开
if [ -f "$ROOT/publish/fast.html" ]; then cp "$ROOT/publish/fast.html" "$WORK/fast.html"; fi
# 免 adb 缺字验收页也常驻：aka 短链小时级就过期，平板要能随时打开 /selfcheck.html
# 自检页的源是 docs/selfcheck.html，publish/ 那份是手工 cp 的副本；副本没跟上就会发旧页。
# 这里以 docs 为准：不一致就用 docs 铺 Pages，并 WARN 提醒回 ROOT 补 cp + 提交（不改 ROOT 树，避免脏树闸误红）。
SELF_DOCS="$ROOT/docs/selfcheck.html"
SELF_PUB="$ROOT/publish/selfcheck.html"
SELF_SRC=""
if [ -f "$SELF_DOCS" ]; then
  if [ ! -f "$SELF_PUB" ]; then
    SELF_SRC="$SELF_DOCS"
    echo "WARN selfcheck publish 缺件，按 docs 部署"
  elif ! cmp -s "$SELF_DOCS" "$SELF_PUB"; then
    SELF_SRC="$SELF_DOCS"
    echo "WARN selfcheck docs≠publish（docs=$(md5sum "$SELF_DOCS" | cut -c1-12) publish=$(md5sum "$SELF_PUB" | cut -c1-12)），已按 docs 部署；请在 ROOT 执行 cp docs/selfcheck.html publish/selfcheck.html 并提交"
  else
    SELF_SRC="$SELF_PUB"
  fi
elif [ -f "$SELF_PUB" ]; then
  SELF_SRC="$SELF_PUB"
fi
if [ -n "$SELF_SRC" ]; then
  cp "$SELF_SRC" "$WORK/selfcheck.html"
  echo "SYNC selfcheck src=$(basename "$(dirname "$SELF_SRC")") md5=$(md5sum "$WORK/selfcheck.html" | cut -c1-12) size=$(wc -c < "$WORK/selfcheck.html")"
fi
for f in sw.js version.json manifest.webmanifest; do
  [ -f "$ROOT/publish/$f" ] && cp "$ROOT/publish/$f" "$WORK/$f"
done
mkdir -p "$WORK/assets" "$WORK/data"
rsync -a "$ROOT/publish/assets/" "$WORK/assets/"
rsync -a "$ROOT/publish/data/" "$WORK/data/"

# 3) 站点脚本（构建产物，index.html 直接引用 js/app.js）+ 源码留档为 app.src.js
mkdir -p "$WORK/js"
rsync -a "$ROOT/publish/js/" "$WORK/js/"
cp "$ROOT/js/app.js" "$WORK/js/app.src.js"
rsync -a "$ROOT/css/" "$WORK/css/"
for f in build_publish.py deploy_pages.sh README.md; do
  [ -f "$ROOT/$f" ] && cp "$ROOT/$f" "$WORK/$f"
done

# 4) 旧的 publish/ 与根目录重复，仓库里不再保留
if [ -d "$WORK/publish" ]; then rm -rf "$WORK/publish"; fi

# 4b) 干跑出口：只铺不推，供负例/回归验证用（release_close.sh --dry-run 依赖它）
if [ "${DRYRUN:-0}" = "1" ]; then
  echo "SUM deploy dryrun=1 work=$WORK"
  exit 0
fi

# 5) 提交并推送
git add -A
if git diff --cached --quiet; then
  echo "无改动，跳过推送"
  exit 0
fi
git -c user.name="Jk150531" -c user.email="jk150531@users.noreply.github.com" commit -q -m "$MSG"
git push -q origin main
echo "已推送：$(git log --oneline -1)"
echo "线上地址：https://jk150531.github.io/bharat-map/"
echo "SUM deploy dryrun=0 msg=$MSG"
