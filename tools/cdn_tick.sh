#!/bin/bash
# cdn_tick.sh —— 短链到期预判落成「机器可读 + 跨机可见」：docs/cdn_expiry.json + docs/refresh_plan.md
# 为什么：36 条 aka 短链 ttl=7，建链日固定，到期日是死数（01-02 建链 → 01-09 到期）。
# 靠人记「01-06 复跑、01-07 刷链」必然漏；接进 6h 常驻轮次 + Pages 根，家机读一行就看见剩几天。
# v2（16:59）：光喊「剩 2 天」等于没用——到期那天没人值守时，还得有人翻 skill 查该传哪 6 件、什么顺序、验什么。
#   所以 alert!=OK 时同轮把 refresh_plan.py 的照抄计划落到固定路径 docs/refresh_plan.md，与 json 一起推 Pages；
#   alert=OK 时写一份桩覆盖它，避免上一次的过期计划长期挂在线上被当成当前指令。
# 退出码恒 0：到期/告警记在 json 的 expiry_rc / alert 里，不能因为它把 daemon 那一轮判失败；
#   refresh_plan 失败同样不判红，只在 json 的 plan_rc 与计划文件尾部标注，该轮照常 push。
# 自测钩子 BHARAT_FORCE_ALERT=WARN|EXPIRED 只改「要不要出计划」的分支，不改 json 里的真实 alert（json 必须始终反映实际）。
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" || exit 2
TMP=/tmp/cdn_expiry_tick.out
python3 tools/cdn_expiry.py --quiet > "$TMP" 2>&1; RC=$?
SUM="$(grep -a '^SUM ' "$TMP" | tail -1)"
python3 - "$RC" "$SUM" <<'PY'
import json,re,sys,time
rc=int(sys.argv[1]); s=sys.argv[2] if len(sys.argv)>2 else ''
def g(k,d=0):
    m=re.search(k+r'=(\d+)',s)
    return int(m.group(1)) if m else d
links,warn,expired,minl=g('links'),g('warn'),g('expired'),g('min_left')
alert='EXPIRED' if (rc==4 or expired>0) else ('WARN' if (rc==3 or warn>0) else 'OK')
d={"schema":"bharat-cdn-expiry/1","generated_at":time.strftime('%Y-%m-%dT%H:%M:%S%z'),
   "as_of":time.strftime('%Y-%m-%d'),"links":links,"warn":warn,"expired":expired,
   "min_left_days":minl,"expiry_rc":rc,"alert":alert,
   "ledger":"docs/cdn_ledger.tsv","cmd":"python3 tools/cdn_expiry.py --quiet",
   "rule":"ttl=7 天；min_left<=2 记 WARN(rc=3)；已过期记 EXPIRED(rc=4)",
   "plan_file":"docs/refresh_plan.md","plan_links":0,"plan_rc":None}
open('docs/cdn_expiry.json','w',encoding='utf-8',newline='').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
PY
rm -f "$TMP"

REAL_ALERT="$(python3 -c "import json;print(json.load(open('docs/cdn_expiry.json',encoding='utf-8'))['alert'])" 2>/dev/null || echo UNKNOWN)"
ALERT="${BHARAT_FORCE_ALERT:-$REAL_ALERT}"
PLAN_RC=0
PSUM=""
if [ "$ALERT" != "OK" ]; then
  POUT=/tmp/cdn_plan_tick.out
  rm -f docs/refresh_plan.md            # 必须先删：否则上一份量够、新版失败时 [ -s ] 会拿旧计划蒙混过关
  WD=""; [ -n "${BHARAT_PLAN_WARN_DAYS:-}" ] && WD="--warn-days ${BHARAT_PLAN_WARN_DAYS}"
  python3 tools/refresh_plan.py --out docs/refresh_plan.md $WD > "$POUT" 2>&1 || PLAN_RC=$?
  PSUM="$(grep -a '^SUM plan=' "$POUT" | tail -1)"
  if [ ! -s docs/refresh_plan.md ]; then
    if grep -qa '^SKIP' "$POUT"; then
      printf '%s\n' "# 短链刷新计划 · 无到期项" "" "- alert=${ALERT} 但 refresh_plan 判无到期项（urgent=0），不出清单；以 cdn_expiry.json 的 min_left_days 为准。" > docs/refresh_plan.md
    else
      echo "PLANFAIL rc=$PLAN_RC 计划未生成"
      [ "$PLAN_RC" = "0" ] && PLAN_RC=9
      printf '%s\n' "# 短链刷新计划 · 生成失败" "" "- refresh_plan.py rc=$PLAN_RC（见 /tmp/cdn_plan_tick.out，刷链前先修这条）" > docs/refresh_plan.md
    fi
  fi
  rm -f "$POUT"
else
  {
    echo "# 短链刷新计划 · 当前无到期项"
    echo
    echo "- 生成时间：$(date '+%Y-%m-%d %H:%M:%S')　alert=OK"
    echo "- 说明：cdn_expiry 判据 ttl=7 天、min_left<=2 才出计划；本条为覆盖桩，避免上一次的过期计划留在线上被当成当前指令。"
    echo "- 实时剩余天数见同目录 cdn_expiry.json 的 min_left_days。"
  } > docs/refresh_plan.md
fi
if [ "$PLAN_RC" != "0" ]; then
  { echo; echo "---"; echo "> 本份计划生成异常：refresh_plan.py rc=$PLAN_RC，刷链前先修这条再照抄。"; } >> docs/refresh_plan.md
fi

python3 - "$PLAN_RC" "$PSUM" <<'PY'
import json,re,sys
rc=int(sys.argv[1]); s=sys.argv[2] if len(sys.argv)>2 else ''
p='docs/cdn_expiry.json'
d=json.load(open(p,encoding='utf-8'))
m=re.search(r'urgent=(\d+)',s)
d['plan_links']=int(m.group(1)) if m else (d.get('warn',0)+d.get('expired',0))
d['plan_rc']=rc
d['plan_bytes']=len(open('docs/refresh_plan.md','rb').read())
open(p,'w',encoding='utf-8',newline='').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
print("CDNTICK alert=%s links=%s warn=%s expired=%s min_left=%s rc=%s plan_rc=%s plan_links=%s plan_bytes=%s -> docs/cdn_expiry.json + docs/refresh_plan.md"
      % (d['alert'],d['links'],d['warn'],d['expired'],d['min_left_days'],d['expiry_rc'],rc,d['plan_links'],d['plan_bytes']))
PY
exit 0
