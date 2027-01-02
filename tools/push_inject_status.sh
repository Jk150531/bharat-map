#!/bin/bash
# push_inject_status.sh —— 把最近一轮 503 回归结果发到 Pages 根，供家机跨机读取。
# 为什么走 Pages：家机直连 github.com / raw.githubusercontent.com 全 000（本轮实测），只有 *.github.io 通；
# 所以状态文件必须落在 main 分支根（= Pages 站点根），不能指望 raw。
# 输入：docs/inject_history.tsv 末条数据行 + inject_watch.log 最近一次 rc。
# 输出：Pages 根 inject_status.json；本地留一份 docs/inject_status.json。
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${TMPDIR:-/tmp}/bharat-pages"
REMOTE="https://github.com/Jk150531/bharat-map.git"
OUT="$ROOT/docs/inject_status.json"

python3 - "$ROOT" "$OUT" <<'PY'
import json,sys,os,time,re
root,out=sys.argv[1],sys.argv[2]
rows=[l.rstrip('\n') for l in open(os.path.join(root,'docs/inject_history.tsv'),encoding='utf-8')
      if l.strip() and not l.startswith('#') and not l.startswith('ts\t')]
last=rows[-1].split('\t') if rows else []
rc=None; runs=0
lg='/home/user/bharat_alive/inject_watch.log'
if os.path.exists(lg):
    t=open(lg,encoding='utf-8',errors='replace').read()
    rs=re.findall(r'rc=(\d+)',t); rc=rs[-1] if rs else None
    runs=len(re.findall(r'=== \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} start',t))
d={"schema":"bharat-inject-status/1","generated_at":time.strftime('%Y-%m-%dT%H:%M:%S%z'),
   "last":{"ts":last[0] if last else None,"build":last[1] if len(last)>1 else None,
           "pol_cold":last[2] if len(last)>2 else None,"pol_warm":last[3] if len(last)>3 else None,
           "verdict":last[6] if len(last)>6 else None},
   "last_rc":rc,"runs_total":runs,"history_rows":len(rows),
   "schedule":"supervisord bharat-inject, interval 21600s",
   "rule":"暖判据=至少一轮 pol>=1；warm_preheat_miss 单列不计红"}
open(out,'w',encoding='utf-8',newline='').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
print('LOCAL',out,os.path.getsize(out))
PY
[ -f "$OUT" ] || { echo "no status file"; exit 1; }
if [ ! -d "$WORK/.git" ]; then
  rm -rf "$WORK"; git clone --depth 1 "$REMOTE" "$WORK" -q || { echo "clone fail"; exit 2; }
fi
cd "$WORK" || exit 2
git fetch -q origin main && git reset -q --hard origin/main || { echo "sync fail"; exit 2; }
cp "$OUT" "$WORK/inject_status.json"
[ -f "$ROOT/docs/cdn_expiry.json" ] && cp "$ROOT/docs/cdn_expiry.json" "$WORK/cdn_expiry.json"
[ -f "$ROOT/docs/refresh_plan.md" ] && cp "$ROOT/docs/refresh_plan.md" "$WORK/refresh_plan.md"
if [ -z "$(git status --porcelain -- inject_status.json cdn_expiry.json refresh_plan.md 2>/dev/null)" ]; then echo "UNCHANGED"; exit 0; fi   # 注意：不能用 git diff --quiet，它对未跟踪文件永远返回 0，首次发布会被误判 UNCHANGED
git add inject_status.json; [ -f cdn_expiry.json ] && git add cdn_expiry.json; [ -f refresh_plan.md ] && git add refresh_plan.md
git -c user.name="bharat-daemon" -c user.email="daemon@local" commit -q -m "inject_status: $(python3 -c "import json;d=json.load(open('$OUT'));print(d['last']['ts'],d['last']['verdict'],'rc='+str(d['last_rc']))")"
git push -q origin main && echo "PUSHED $(git rev-parse --short HEAD)" || { echo "push fail"; exit 3; }
