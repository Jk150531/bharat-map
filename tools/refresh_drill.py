#!/usr/bin/env python3
# refresh_drill.py —— 短链刷新日的「前置体检」（dry-run，只读，不改任何文件/不改任何链）
# 用法: python3 tools/refresh_drill.py [--repo 路径] [--as-of YYYY-MM-DD] [--skip-net]
# 判据: 每条检查打 DRILL <name> PASS|FAIL <detail>；末行 SUM checks=N pass=P fail=F min_left=M
# 退出码: 0 全部可刷 / 3 有 FAIL（刷之前必须先修） / 2 仓库路径或台账读不到
import argparse, json, os, re, subprocess, sys, datetime, hashlib, urllib.request, socket, time

REQUIRED = ['build_publish.py', 'make_fast.py', 'deploy_pages.sh', 'push_mirror.sh',
            'cdn.json', 'version.json', 'sw.js', 'publish/fast.html', 'docs/cdn_ledger.tsv',
            'docs/supervisor/bharat-alive.conf', 'tools/alive_tick.sh', 'tools/cdn_expiry.py']
ALIVE_LOG_DIR = '/home/user/bharat_alive'


def sha12(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()[:12]


def parse_ledger(p):
    rows, bad = [], []
    with open(p, encoding='utf-8') as f:
        for i, ln in enumerate(f, 1):
            ln = ln.rstrip('\n')
            if not ln.strip() or ln.lstrip().startswith('#'):
                continue
            cols = ln.split('\t')
            if len(cols) < 5:
                bad.append(i)
                continue
            rows.append(dict(key=cols[0].strip(), file=cols[1].strip(), url=cols[2].strip(),
                             created=cols[3].strip(), ttl=int(cols[4].strip()),
                             note=(cols[5].strip() if len(cols) > 5 else '')))
    return rows, bad


def probe(url, timeout=20):
    req = urllib.request.Request(url, headers={'Range': 'bytes=0-1023',
                                               'User-Agent': 'bharat-drill/1'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            code = r.getcode()
            cr = r.headers.get('Content-Range')
            total = int(cr.split('/')[-1]) if cr and '/' in cr else int(r.headers.get('Content-Length') or 0)
            r.read(2048)
        return code, total
    except urllib.error.HTTPError as e:
        return e.code, 0
    except Exception as e:
        return 'ERR', str(e)[:60]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--as-of', default=datetime.date.today().isoformat())
    ap.add_argument('--skip-net', action='store_true')
    a = ap.parse_args()
    repo = a.repo
    if not os.path.isdir(repo):
        print(f'DRILL env FAIL repo_missing {repo}')
        print('SUM checks=0 pass=0 fail=1 min_left=NA')
        return 2
    as_of = datetime.date.fromisoformat(a.as_of)
    fails = 0
    checks = 0

    def rec(name, ok, detail):
        nonlocal fails, checks
        checks += 1
        if not ok:
            fails += 1
        print(f'DRILL {name} {"PASS" if ok else "FAIL"} {detail}')

    # 1 必需文件
    miss = [f for f in REQUIRED if not os.path.exists(os.path.join(repo, f))]
    rec('files', not miss, f'need={len(REQUIRED)} missing={len(miss)} {",".join(miss)}'.rstrip())

    # 2 台账
    lp = os.path.join(repo, 'docs/cdn_ledger.tsv')
    rows, bad = ([], [])
    if os.path.exists(lp):
        rows, bad = parse_ledger(lp)
    min_left = None
    if rows:
        lefts = [((datetime.date.fromisoformat(r['created']) + datetime.timedelta(days=r['ttl'])) - as_of).days
                 for r in rows]
        min_left = min(lefts)
    rec('ledger', bool(rows) and not bad,
        f'rows={len(rows)} bad_lines={len(bad)} keys={",".join(r["key"] for r in rows)}')

    # 2b 到期日：已过期=灾难（链已 404，必须当天刷），<=2 天=进告警窗但可刷
    if min_left is None:
        rec('expiry', False, 'min_left_unknown')
    else:
        rec('expiry', min_left > 0,
            f'min_left={min_left}d ' + ('EXPIRED(已过期，链已不可用)' if min_left <= 0
                                        else ('WARN(<=' + '2d 告警窗)' if min_left <= 2 else 'ok')))

    # 3 cdn.json 与台账一致（cdn.json 只覆盖 5 条静态资源，fast/core 不在其中）
    cj = os.path.join(repo, 'cdn.json')
    if os.path.exists(cj) and rows:
        cdn = json.load(open(cj, encoding='utf-8'))
        cdn = cdn.get('map', cdn) if isinstance(cdn, dict) else cdn
        ledger_by_file = {r['file']: r['url'] for r in rows}
        diff = []
        for f, u in (cdn.items() if isinstance(cdn, dict) else []):
            lf = ledger_by_file.get(f)
            if lf is None:
                diff.append(f'{f}:not_in_ledger')
            elif lf != u:
                diff.append(f'{f}:url_mismatch')
        rec('cdnjson', not diff, f'entries={len(cdn) if hasattr(cdn, "__len__") else "?"} diff={",".join(diff) or "none"}')
    else:
        rec('cdnjson', False, 'cdn_or_ledger_missing')

    # 4 三处版本号一致
    bno = vj = sw = ''
    bp = os.path.join(repo, 'build_publish.py')
    if os.path.exists(bp):
        m = re.search(r'BUILDNO\s*=\s*["\']([^"\']+)', open(bp, encoding='utf-8', errors='ignore').read())
        bno = m.group(1) if m else ''
    if os.path.exists(os.path.join(repo, 'version.json')):
        vj = json.load(open(os.path.join(repo, 'version.json'), encoding='utf-8')).get('build', '')
    if os.path.exists(os.path.join(repo, 'sw.js')):
        sws = open(os.path.join(repo, 'sw.js'), encoding='utf-8', errors='ignore').read()
        m = re.search(r'CACHE\s*=\s*["\']([^"\']+)', sws)
        sw = m.group(1) if m else ''
    consistent = bool(bno) and bool(vj) and bool(sw) and (bno.replace('v', '') in vj) and (bno in sw+sw)
    rec('version', consistent, f'BUILDNO={bno} version.json={vj} sw.CACHE={sw}')

    # 4b 自检页 docs≡publish。deploy_pages.sh 只铺 publish/*，改了 docs/selfcheck.html
    #    不 cp 到 publish 就等于没发（本线踩过）；这里用 md5 卡住两侧必须同字节。
    import hashlib as _hl
    def _md5(pp):
        h = _hl.md5()
        with open(pp, 'rb') as f:
            for b in iter(lambda: f.read(1 << 20), b''):
                h.update(b)
        return h.hexdigest()
    sc_doc = os.path.join(repo, 'docs', 'selfcheck.html')
    sc_pub = os.path.join(repo, 'publish', 'selfcheck.html')
    if os.path.exists(sc_doc) and os.path.exists(sc_pub):
        d1, d2 = _md5(sc_doc), _md5(sc_pub)
        rec('selfcheck_copy', d1 == d2,
            f'docs={os.path.getsize(sc_doc)}B/{d1[:12]} publish={os.path.getsize(sc_pub)}B/{d2[:12]}')
    else:
        rec('selfcheck_copy', False, f'docs={os.path.exists(sc_doc)} publish={os.path.exists(sc_pub)}')

    # 4c app.js.gz 必须就是 app.js 的 gzip。gz 与 app.js 不同步时线上首包会「解出旧代码」，
    #    表现成「改了没生效」，比报错难查得多。
    a_pub = os.path.join(repo, 'publish', 'js', 'app.js')
    a_gz = os.path.join(repo, 'publish', 'js', 'app.js.gz')
    if os.path.exists(a_pub) and os.path.exists(a_gz):
        import gzip as _gz
        try:
            same = _gz.decompress(open(a_gz, 'rb').read()) == open(a_pub, 'rb').read()
            rec('apps_gz', same,
                f'app.js={os.path.getsize(a_pub)}B gz={os.path.getsize(a_gz)}B '
                f'{"逐字节同" if same else "不同（需重建 gz）"}')
        except Exception as e:  # noqa: BLE001
            rec('apps_gz', False, f'gunzip 失败 {e!r}')
    else:
        rec('apps_gz', False, f'app={os.path.exists(a_pub)} gz={os.path.exists(a_gz)}')

    # 4d 产物不能比源旧：源比 publish 新说明改了 js/app.js 没重建，构建链会用旧代码发版
    src_js = os.path.join(repo, 'js', 'app.js')
    if os.path.exists(src_js) and os.path.exists(a_pub):
        stale = os.path.getmtime(src_js) > os.path.getmtime(a_pub) + 1
        rec('src_fresh', not stale,
            f'src={os.path.getsize(src_js)}B/{time.strftime("%m-%d %H:%M", time.localtime(os.path.getmtime(src_js)))} '
            f'pub={os.path.getsize(a_pub)}B/{time.strftime("%m-%d %H:%M", time.localtime(os.path.getmtime(a_pub)))}'
            f'{"（源更新，需重建）" if stale else ""}')
    else:
        rec('src_fresh', False, f'src={os.path.exists(src_js)} pub={os.path.exists(a_pub)}')

    # 5 家机探测表与台账同源。真源已从 ps1 内硬编码改成 tools/home/link_probe_urls.json
    #   （由 tools/gen_probe_table.py 从台账生成）；ps1 只在 json 缺失时退回内嵌表。
    hp = os.path.join(repo, 'tools/home/link_probe.ps1')
    hj = os.path.join(repo, 'tools/home/link_probe_urls.json')
    if os.path.exists(hj):
        jt = json.load(open(hj, encoding='utf-8'))
        miss_url = [r['key'] for r in rows if jt.get(r['key']) != r['url']]
        ps1_ok = True
        if os.path.exists(hp):
            ps1_ok = 'link_probe_urls.json' in open(hp, encoding='utf-8', errors='ignore').read()
        rec('probe_table', (not miss_url) and ps1_ok,
            f'ledger={len(rows)} json_diff={",".join(miss_url) or "none"} ps1_uses_json={ps1_ok}')
    elif os.path.exists(hp):
        txt = open(hp, encoding='utf-8', errors='ignore').read()
        miss_url = [r['key'] for r in rows if r['url'] not in txt]
        rec('probe_table', not miss_url, f'ledger={len(rows)} inline missing={",".join(miss_url) or "none"}')
    else:
        rec('probe_table', False, 'tools/home/link_probe_urls.json 与 link_probe.ps1 都缺')

    # 6 git 干净 + 提交可读
    try:
        st = subprocess.run(['git', '-C', repo, 'status', '--porcelain'], capture_output=True, text=True, timeout=30).stdout.strip()
        dirty = [l for l in st.splitlines() if l.strip()]
        rec('git_clean', not dirty, 'dirty=' + (str(len(dirty)) + ':' + ';'.join(dirty[:3]) if dirty else '0'))
        head = subprocess.run(['git', '-C', repo, 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True, timeout=30).stdout.strip()
        mir = subprocess.run(['git', '-C', repo, 'rev-parse', '--short', 'src-mirror'], capture_output=True, text=True, timeout=30).stdout.strip()
        print(f'DRILL revs INFO HEAD={head} src-mirror={mir}')
    except Exception as e:
        rec('git_clean', False, f'git_err {e}')

    # 7 看护日志目录可写
    ok_dir = os.path.isdir(ALIVE_LOG_DIR) and os.access(ALIVE_LOG_DIR, os.W_OK)
    rec('alive_dir', ok_dir, f'{ALIVE_LOG_DIR} exists={os.path.isdir(ALIVE_LOG_DIR)} writable={os.access(ALIVE_LOG_DIR, os.W_OK) if os.path.isdir(ALIVE_LOG_DIR) else False}')

    # 8 七条链存活（这是刷新日真正要换掉的东西：先确认「换之前是活的」）
    if a.skip_net:
        print('DRILL links SKIP --skip-net')
    else:
        dead = []
        for r in rows:
            code, total = probe(r['url'])
            if code not in (200, 206) or not total:
                dead.append(f'{r["key"]}={code}/{total}')
        rec('links', not dead, f'n={len(rows)} dead={",".join(dead) or "0"}')

    # 9 编排脚本接线（刷新日真正执行的那条链有没有被后来的编辑改坏）
    #   判据: 语法过 / 6b 探测表步骤存在且位于「重写台账」之后、「push_mirror」之前 / 收尾提示已改成传 JSON / 旧的「手抄 7 条」已删除
    rr = os.path.join(repo, 'tools', 'refresh_run.sh')
    if not os.path.isfile(rr):
        rec('pipeline', False, 'tools/refresh_run.sh 缺失')
    else:
        txt = open(rr, encoding='utf-8').read()
        syn = subprocess.run(['bash', '-n', rr], capture_output=True, text=True, timeout=30)
        syn_ok = syn.returncode == 0
        i_ledger = txt.find('重写台账')
        i_gen = txt.find('gen_probe_table.py')
        i_chk = txt.find('gen_probe_table.py --check')
        i_mirror = txt.find('push_mirror.sh')
        has_gen = i_gen >= 0 and i_chk > i_gen
        order_ok = (i_ledger >= 0 and i_gen > i_ledger and i_mirror > i_chk >= 0)
        hint_ok = 'link_probe_urls.json' in txt
        ban = txt.count('表内 7 条 URL 换成新链')
        # 上线对账脚本必须真的存在、能编译、被 refresh_run 收尾引用（不能只是文件躺在 tools/ 里没人喊）
        vl = os.path.join(repo, 'tools', 'verify_live.py')
        vl_exists = os.path.isfile(vl)
        vl_py = False
        vl_mark = False
        vl_size = 0
        if vl_exists:
            vl_size = os.path.getsize(vl)
            src = open(vl, encoding='utf-8').read()
            vl_mark = 'SUM vlive' in src and 'live_build' in src
            # sw 升版是最易漏的一处（deploy 只推 publish/，sw.js 靠 cp 带过去），对账必须含这项
            vl_sw = 'sw_cache' in src
            try:  # 用内置 compile 而不是 py_compile：后者会在 tools/ 下留 __pycache__，把 git_clean 弄脏
                compile(src, vl, 'exec')
                vl_py = vl_size > 4000
            except SyntaxError:
                vl_py = False
        i_vl = txt.find('verify_live.py')
        vl_ref = i_vl > i_gen >= 0
        # fastpost 段（fast 必须 finish 之后才传）也要有闸门脚本，且被收尾提示喊到
        fg = os.path.join(repo, 'tools', 'fastpost_guard.sh')
        fg_ok = os.path.isfile(fg) and 'SUM fpguard' in open(fg, encoding='utf-8').read()
        # 回滚三件套（snapshot/verify/restore）也必须有脚本 + 被收尾提示喊到，否则半升版没退路
        rbk = os.path.join(repo, 'tools', 'refresh_rollback.sh')
        rb_ok = os.path.isfile(rbk) and 'SUM rbguard' in open(rbk, encoding='utf-8').read()
        rb_ref = 'refresh_rollback.sh' in txt
        fg_ref = 'tools/fastpost_guard.sh' in txt
        ok = syn_ok and has_gen and order_ok and hint_ok and ban == 0 and vl_py and vl_mark and vl_ref and vl_sw and fg_ok and fg_ref and rb_ok and rb_ref
        rec('pipeline', ok,
            f'bash_n={"ok" if syn_ok else "FAIL"} gen={int(has_gen)} order={int(order_ok)}'
            f' hint_json={int(hint_ok)} stale_hint={ban}'
            f' vlive_py={int(vl_py)} vlive_mark={int(vl_mark)} vlive_ref={int(vl_ref)} vlive_sw={int(vl_sw)} vlive_b={vl_size}'
            f' fpguard={int(fg_ok)} fp_ref={int(fg_ref)}'
            f' rb_py={int(rb_ok)} rb_ref={int(rb_ref)}')

    print(f'SUM checks={checks} pass={checks-fails} fail={fails} min_left={min_left if min_left is not None else "NA"}')
    return 0 if fails == 0 else 3


if __name__ == '__main__':
    sys.exit(main())
