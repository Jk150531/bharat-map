#!/usr/bin/env bash
# 503 降级回归：冷启动 + 暖启动两档，一条命令判 PASS/FAIL。
# 用法: bash tools/inject_regress.sh [base]
# 注意：Pages 会偶发 503 / ERR_EMPTY_RESPONSE（导航阶段就断），必须重试，否则 Pages 抖动会被判成降级回归失败（假红）。
set -u
B="${1:-https://jk150531.github.io/bharat-map}"
D=/tmp/inject_regress; mkdir -p $D; TS=$(date +%H%M%S)
run_mode() {  # $1=mode(cold|warm) $2=输出文件
  local m=$1 out=$2 extra=""; [ "$m" = warm ] && extra="--warm"
  for i in 1 2 3; do
    python3 tools/inject503.py "$B" 2 --w 393 --h 851 --dsf 1 --year 1500 $extra > "$out" 2>&1
    if grep -q 'RESULT PASS' "$out" && [ "$(grep -c '^RUN ' "$out")" -eq 2 ]; then return 0; fi
    echo "# retry $m attempt $i failed: $(grep -oE 'ERR_[A-Z_]+|RESULT FAIL|Traceback' "$out" | head -1)" >> "$out"
    sleep 5
  done
  return 1
}
run_mode cold $D/cold_$TS.log; RC_C=$?
run_mode warm $D/warm_$TS.log; RC_W=$?
python3 - "$D/cold_$TS.log" "$D/warm_$TS.log" "$RC_C" "$RC_W" <<'PY'
import re,sys
cold,warm,rc_c,rc_w=sys.argv[1:5]
def dig(p):
    t=open(p,encoding='utf-8',errors='replace').read()
    runs=[(int(a),int(b),int(c),d) for a,b,c,d in
          re.findall(r'RUN (\d+) \| .*?降级: pol=(\d+).*?放通后 (\d+)s .*?\| (PASS|FAIL)',t)]
    return runs,('RESULT PASS' in t)
c,ock=dig(cold); w,owk=dig(warm)
ok=(len(c)==2 and len(w)==2 and ock and owk and int(rc_c)==0 and int(rc_w)==0
    and all(x[1]==0 for x in c) and any(x[1]>=1 for x in w)
    and all(1<=x[2]<=30 for x in c+w))
import json,os,time
bld=''
for line in open(cold,encoding='utf-8',errors='replace'):
    if line.startswith('JSON '):
        try: bld=json.loads(line[5:]).get('after',{}).get('build','') or ''
        except Exception: pass
row=f"{time.strftime('%Y-%m-%d %H:%M:%S')}\t{bld}\t{[x[1] for x in c]}\t{[x[1] for x in w]}\t{[x[2] for x in c]}\t{[x[2] for x in w]}\t{'OK' if (len(c)==2 and len(w)==2 and ock and owk and all(x[1]==0 for x in c) and any(x[1]>=1 for x in w) and all(1<=x[2]<=30 for x in c+w)) else 'BAD'}"
if len(c)==0 or len(w)==0:
    # 整档一条 RUN 行都没解析到 = 环境/入口就坏了（2027-01-02 15:37 PATH 收窄导致 python3 无 playwright 即此形），
    # 不是回归失败：不写台账（否则会留空字段 BAD 行污染趋势），单独 NORUN 退出码 4。
    print(f"NORUN cold_runs={len(c)} warm_runs={len(w)} cold_rc={rc_c} warm_rc={rc_w} 不作台账，查 {cold} / {warm}")
    sys.exit(4)
h='docs/inject_history.tsv'
if not os.path.exists(h):
    open(h,'w',encoding='utf-8',newline='').write("ts\tbuild\tpol_cold\tpol_warm\trec_cold\trec_warm\tverdict\n")
open(h,'a',encoding='utf-8',newline='').write(row+"\n")
print(f"SUM inject_503 cold={'PASS' if ock else 'FAIL'}(rc={rc_c}) warm={'PASS' if owk else 'FAIL'}(rc={rc_w})"
      f" pol_cold={[x[1] for x in c]} pol_warm={[x[1] for x in w]}"
      f" recover_s cold={[x[2] for x in c]} warm={[x[2] for x in w]}"
      f" warm_preheat_miss={sum(1 for x in w if x[1]==0)} verdict={'OK' if ok else 'BAD'}")
sys.exit(0 if ok else 3)
PY
