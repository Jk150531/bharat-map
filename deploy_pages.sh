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
if [ -f "$ROOT/publish/selfcheck.html" ]; then cp "$ROOT/publish/selfcheck.html" "$WORK/selfcheck.html"; fi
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
