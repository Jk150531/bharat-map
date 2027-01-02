#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""刷新日「上线后对账」：把仓库里的配置、产物、云端短链、Pages 实际页面四者互相对一遍。
不是体检（刷新前）也不是 drill（九项前置），是**换完短链、推完 Pages 之后**的最后一公里：
确认线上真的是这一版、cdn.json/fast-bundle/台账/fast.html 全部指向**同一批**新短链。

用法:
  python3 tools/verify_live.py                # 打 VLIVE <name> PASS|FAIL <detail> + 末行 SUM
  python3 tools/verify_live.py --repo /tmp/x  # 换仓库副本做负例
  python3 tools/verify_live.py --skip-net     # 只核本地互指（无网时）

退出码: 0 全过 / 3 有项没过 / 2 环境不对
"""
import argparse
import gzip
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

SITE = 'https://jk150531.github.io/bharat-map/'
UA = {'User-Agent': 'bharat-vlive/1'}
GZ_KEYS = ('app', 'boot')
# Pages / aka 会偶发 502/503（上游 connect error），单次命中就判 FAIL 会造出假红。
# 真红必须由「重试到次数上限仍 5xx」来证明；重试次数一并打进 detail，假红与真红才分得开。
TRIES = 3
ATTEMPTS = {}


def _retry(fn, url, *a, **kw):
    last = None
    for i in range(TRIES):
        last = fn(url, *a, **kw)
        code = last[0]
        transient = (code == 'ERR') or (isinstance(code, int) and 500 <= code <= 599)
        if not transient:
            ATTEMPTS[url] = i + 1
            return last
        if i < TRIES - 1:
            time.sleep(1.5 * (i + 1))
    ATTEMPTS[url] = TRIES
    return last


def fetch(url, timeout=25, rng=True):
    h = dict(UA)
    if rng:
        h['Range'] = 'bytes=0-2047'
    req = urllib.request.Request(url, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            code = r.getcode()
            cr = r.headers.get('Content-Range')
            total = int(cr.split('/')[-1]) if cr and '/' in cr else int(r.headers.get('Content-Length') or 0)
            body = r.read()
        return code, total, body
    except urllib.error.HTTPError as e:
        return e.code, 0, b''
    except Exception as e:
        return 'ERR', 0, str(e).encode()[:80]


def fetch_full(url, timeout=40):
    req = urllib.request.Request(url, headers=dict(UA))
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.getcode(), r.read()
    except urllib.error.HTTPError as e:
        return e.code, b''
    except Exception as e:
        return 'ERR', str(e).encode()[:80]


def main():
    global SITE
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--skip-net', action='store_true')
    ap.add_argument('--site', default=SITE, help='覆盖站点根，负例用（如本地稳定 503）')
    a = ap.parse_args()
    repo = a.repo
    SITE = a.site if a.site.endswith('/') else a.site + '/'
    if not os.path.isdir(os.path.join(repo, 'publish')):
        print(f'VLIVE env FAIL repo_bad {repo}')
        print('SUM vlive checks=0 pass=0 fail=1')
        return 2

    checks = fails = 0
    build = 'NA'

    def rec(name, ok, detail):
        nonlocal checks, fails
        checks += 1
        if not ok:
            fails += 1
        print(f'VLIVE {name} {"PASS" if ok else "FAIL"} {detail}')

    # 台账 = 唯一真源
    led = {}
    with open(os.path.join(repo, 'docs', 'cdn_ledger.tsv'), encoding='utf-8') as f:
        for ln in f:
            if ln.startswith('#') or not ln.strip():
                continue
            p = ln.rstrip('\n').split('\t')
            led[p[0]] = p[2].strip()
    with open(os.path.join(repo, 'build_publish.py'), encoding='utf-8') as f:
        m = re.search(r'BUILDNO\s*=\s*"(v\d+)"', f.read())
    bno = m.group(1) if m else 'v?'
    build = bno

    # 1 线上 index 的 __BUILD 是不是这一版
    # 2 线上 index 字节数与本地 publish/index.html 一致
    idx_local = os.path.getsize(os.path.join(repo, 'publish', 'index.html'))
    if a.skip_net:
        print('VLIVE live SKIP --skip-net')
    else:
        code, total, body = _retry(fetch, SITE, rng=False)
        txt = body.decode('utf-8', 'ignore')
        mb = re.search(r'__BUILD\s*=\s*"(v\d+)"', txt)
        live_b = mb.group(1) if mb else '?'
        rec('live_build', code == 200 and live_b == bno,
            f'live={live_b} repo={bno} code={code}')
        rec('live_index', total == idx_local,
            f'live_bytes={total} local={idx_local}')
        # fast 必须比内容 md5：两条不同 fast 的字节数可以完全相同（每日刷新实测 210490），
        # 只比字节数会让「线上还是旧版 fast」静默 PASS —— 与 tools/health_check.sh 口径对齐。
        u_fast = SITE + f'fast.html?cb=vl{bno}{os.getpid()}'
        code_f, total_f, body_f = _retry(fetch, u_fast, rng=False)
        fast_path = os.path.join(repo, 'publish', 'fast.html')
        fast_local = os.path.getsize(fast_path)
        fast_md5 = hashlib.md5(open(fast_path, 'rb').read()).hexdigest()
        live_md5 = hashlib.md5(body_f).hexdigest() if code_f == 200 else 'NA'
        rec('live_fast', code_f == 200 and live_md5 == fast_md5,
            f'code={code_f} live_bytes={total_f} live_md5={live_md5[:12]} local_md5={fast_md5[:12]} bytes_eq={total_f == fast_local}')

    # 3 cdn.json 5 条与台账同值
    cdn = json.load(open(os.path.join(repo, 'cdn.json'), encoding='utf-8'))
    pair = {'js/app.js': 'app', 'data/boot.json': 'boot',
            'assets/relief-m.jpg': 'relief_m', 'assets/relief.jpg': 'relief',
            'assets/relief-m.webp': 'relief_webp'}
    bad = [f'{k}!={pair[k]}' for k, v in cdn.items() if led.get(pair[k]) != v]
    rec('cdn_json', not bad and len(cdn) == 5, f'n={len(cdn)} diff={",".join(bad) or "0"}')

    # 4 fast-bundle 指向台账的 core
    fb = json.load(open(os.path.join(repo, 'fast-bundle.json'), encoding='utf-8'))
    rec('fast_bundle', fb.get('url') == led.get('core'),
        f'json={fb.get("url", "?")[-12:]} ledger={led.get("core", "?")[-12:]}')

    # 5 publish/fast.html 真的引用了这批 app 和 core
    fh = open(os.path.join(repo, 'publish', 'fast.html'), encoding='utf-8', errors='ignore').read()
    app_id = led['app'].split('/s/')[-1].split('?')[0]
    core_id = led['core'].split('/s/')[-1].split('?')[0]
    ok5 = app_id in fh and core_id in fh
    rec('fast_html_refs', ok5,
        f'app={int(app_id in fh)} core={int(core_id in fh)} app_id={app_id}')

    # 6 七条短链都能取到，且内容与本地产物一致
    #   gz 两条（app/boot）拉全量解压比 sha256——比体积靠谱：python gzip -9 与 shell 的 gzip -9 输出字节数不同（实测 app 173578 vs 173248），体积相等这条判据本身就是错的
    #   其余按体积比本地产物
    if a.skip_net:
        print('VLIVE links SKIP --skip-net')
    else:
        gzpair = {'app': os.path.join(repo, 'publish', 'js', 'app.js'),
                  'boot': os.path.join(repo, 'publish', 'data', 'boot.json')}
        szpair = {'relief_m': os.path.join(repo, 'publish', 'assets', 'relief-m.jpg'),
                  'relief': os.path.join(repo, 'publish', 'assets', 'relief.jpg'),
                  'relief_webp': os.path.join(repo, 'publish', 'assets', 'relief-m.webp'),
                  'fast': os.path.join(repo, 'publish', 'fast.html')}
        bad6 = []
        for k, u in led.items():
            if k in gzpair:
                code, data = fetch_full(u)
                if code not in (200, 206):
                    bad6.append(f'{k}=http{code}')
                    continue
                try:
                    raw = gzip.decompress(data)
                except Exception:
                    bad6.append(f'{k}=not_gzip({len(data)}B)')
                    continue
                lh = hashlib.sha256(open(gzpair[k], 'rb').read()).hexdigest()[:12]
                rh = hashlib.sha256(raw).hexdigest()[:12]
                if lh != rh:
                    bad6.append(f'{k}=sha{rh}!={lh}')
            else:
                code, total, _ = fetch(u)
                exp = os.path.getsize(szpair[k]) if k in szpair else None
                if code not in (200, 206) or not total:
                    bad6.append(f'{k}={code}/{total}')
                elif exp is not None and total != exp:
                    bad6.append(f'{k}=size{total}!={exp}')
        rec('links', not bad6, f'n={len(led)} bad={",".join(bad6) or "0"}')

    # 7b sw.js 的 CACHE/MIRC 必须升到本版，且线上与仓库逐字一致
    #    为什么单列一项：deploy 只推 publish/ 目录，sw.js 靠 `cp sw.js ... publish/` 带过去；
    #    这步一漏，index 会指向新 cdn，但 Service Worker 缓存名还是旧的 ——
    #    老客户端永远命中旧 app.js，页面看着"更新了"其实还是上一版。
    #    坑：源码里写的是 `CACHE = "..."`（等号两侧有空格），`grep -E 'CACHE='` 命中 0。
    def _sw(txt, key):
        m2 = re.search(key + r'\s*=\s*"([^"]+)"', txt)
        return m2.group(1) if m2 else ''
    sw_local = open(os.path.join(repo, 'sw.js'), encoding='utf-8').read()
    lc, lm = _sw(sw_local, 'CACHE'), _sw(sw_local, 'MIRC')
    want = 'bharat-' + bno          # v390 -> bharat-v390-1 / bharat-v390-mir 的前缀
    bad_sw = []
    if want not in lc:
        bad_sw.append(f'local.CACHE={lc}!~{want}')
    if want not in lm:
        bad_sw.append(f'local.MIRC={lm}!~{want}')
    if a.skip_net:
        rec('sw_cache', not bad_sw, f'skip-net local={lc}/{lm} ' + (','.join(bad_sw) if bad_sw else 'ok'))
    else:
        u_sw = SITE + f'sw.js?cb=live{bno}'
        code_s, _, body_s = _retry(fetch, u_sw, rng=False)
        txt = body_s.decode('utf-8', 'replace')
        rc_, rm_ = _sw(txt, 'CACHE'), _sw(txt, 'MIRC')
        if code_s != 200:
            bad_sw.append(f'live={code_s}')
        else:
            if rc_ != lc:
                bad_sw.append(f'live.CACHE={rc_}!=local.{lc}')
            if rm_ != lm:
                bad_sw.append(f'live.MIRC={rm_}!=local.{lm}')
        rec('sw_cache', not bad_sw,
            f'live={rc_}/{rm_} local={lc}/{lm} ' + (','.join(bad_sw) if bad_sw else 'ok') + f' tries={ATTEMPTS.get(u_sw,1)}')

    # 7 version.json 的 bharatNNN 与 BUILDNO 同步
    vj = json.load(open(os.path.join(repo, 'version.json'), encoding='utf-8'))
    vb = str(vj.get('build', ''))
    rec('version_json', vb == 'bharat' + bno.replace('v', ''), f'version={vb} buildno={bno}')

    print(f'SUM vlive checks={checks} pass={checks-fails} fail={fails} build={build}')
    return 0 if fails == 0 else 3


if __name__ == '__main__':
    sys.exit(main())
