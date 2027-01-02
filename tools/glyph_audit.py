#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""缺字（tofu）离线判据：把「某字符在真机上会不会渲染成空框」变成可复算的数字。

为什么要有它：真机（小米平板 nabu/21051182C）长期连不上，缺字只能靠"等人拿设备看"，
而渲染缺字是纯字体覆盖问题 —— 与设备无关的部分完全可以离线算死。
做法：抓站点实际要显示的每一个非 ASCII 码位，逐个查「Android 等效字体集」的 cmap 覆盖。

Android 等效字体集（三条就够，别堆全集）：
  NotoSans-Regular.ttf            拉丁 + 常见符号
  NotoSansDevanagari-Regular.ttf  天城文（भारतवर्ष 这类）
  NotoSansCJK-Regular.ttc         中日韩（中文界面文本）

用法:
  python3 tools/glyph_audit.py                 # 打 GLYPH 行 + 末行 SUM，并写 docs/glyph_coverage.tsv
  python3 tools/glyph_audit.py --out /tmp/x.tsv
  python3 tools/glyph_audit.py --noto-all      # 额外用本机全部 Noto 算「天花板」，区分"罕见字符"与"只缺这条字体"

退出码: 0 全覆盖 / 3 有码位在 Android 等效集里缺（真机必现 tofu）/ 2 字体不全
"""
import argparse
import os
import sys

from fontTools.ttLib import TTFont, TTCollection

SRC = ['js/app.js', 'publish/index.html', 'publish/fast.html']
ANDROID_SET = [
    ('NotoSans', '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'),
    ('Dev', '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf'),
    ('CJK', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),
]


def cmap_of(path):
    if path.lower().endswith('.ttc'):
        col = TTCollection(path, lazy=True)
        return set(col.fonts[0].getBestCmap().keys())
    return set(TTFont(path, lazy=True).getBestCmap().keys())


def block(cp):
    for lo, hi, name in [
        (0x00A0, 0x024F, 'LatinSup'), (0x02B0, 0x02FF, 'SpacingMod'),
        (0x0300, 0x036F, 'Combining'), (0x0900, 0x097F, 'Devanagari'),
        (0x1E00, 0x1EFF, 'LatinExtAdd'), (0x2000, 0x206F, 'GenPunct'),
        (0x2070, 0x209F, 'SuperSub'), (0x20A0, 0x20CF, 'Currency'),
        (0x2190, 0x21FF, 'Arrows'), (0x2200, 0x22FF, 'Math'),
        (0x2500, 0x257F, 'BoxDraw'), (0x25A0, 0x25FF, 'GeomShape'),
        (0x2600, 0x26FF, 'MiscSym'), (0x3000, 0x303F, 'CJKPunct'),
        (0x4E00, 0x9FFF, 'CJK'), (0xFE00, 0xFE0F, 'VarSel'),
        (0xFF00, 0xFFEF, 'Fullwidth'), (0x1F300, 0x1FAFF, 'Emoji'),
    ]:
        if lo <= cp <= hi:
            return name
    return 'other'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='docs/glyph_coverage.tsv')
    ap.add_argument('--src', nargs='+', default=None,
                    help='要审计的文件（默认仓库内三件）；给 /tmp/live/* 可审线上件')
    ap.add_argument('--noto-all', action='store_true')
    a = ap.parse_args()

    miss_font = [p for _, p in ANDROID_SET if not os.path.isfile(p)]
    if miss_font:
        print('FAIL 字体不全: ' + ','.join(miss_font))
        print('SUM glyph distinct=0 missing=0 fonts=0')
        return 2
    cov = {}
    for tag, path in ANDROID_SET:
        cov[tag] = cmap_of(path)
    union = set().union(*cov.values())
    allnoto = None
    if a.noto_all:
        allnoto = set()
        for root, _, files in os.walk('/usr/share/fonts'):
            for f in files:
                if f.startswith('Noto') and (f.endswith('.ttf') or f.endswith('.ttc')):
                    try:
                        allnoto |= cmap_of(os.path.join(root, f))
                    except Exception:
                        pass

    cnt = {}
    rend = {}
    for rel in (a.src if a.src else SRC):
        if not os.path.isfile(rel):
            continue
        s = open(rel, encoding='utf-8', errors='replace').read()
        for i, ch in enumerate(s):
            cp = ord(ch)
            if cp <= 0x7F:
                continue
            cnt[cp] = cnt.get(cp, 0) + 1
            prev = s[i - 1] if i else ''
            nxt = s[i + 1] if i + 1 < len(s) else ''
            # 字符类端点（如 [一-鿿]）是正则语法，不参与渲染；不算缺字
            in_range = (prev == '-' and nxt == ']') or (prev == '[' and nxt == '-') \
                or (prev == '-' and nxt == ']')
            if not in_range:
                rend[cp] = rend.get(cp, 0) + 1

    rows = []
    missing = []
    for cp in sorted(cnt):
        who = [t for t in cov if cp in cov[t]]
        ok = bool(who)
        rn = rend.get(cp, 0)
        if not ok and rn:
            missing.append(cp)
        nb = 'NA'
        if allnoto is not None:
            nb = int(cp in allnoto)
        rows.append((block(cp), '%04X' % cp, chr(cp), cnt[cp], rn, int(ok),
                     ','.join(who) or 'NONE', nb))

    with open(a.out, 'w', encoding='utf-8') as fh:
        fh.write('# block\tcp_hex\tchar\tcount\trender_count\tin_android_set\tcovered_by\tin_noto_all\n')
        for r in rows:
            fh.write('\t'.join(str(x) for x in r) + '\n')

    byb = {}
    for b, _, _, n, rn, ok, _, _ in rows:
        d = byb.setdefault(b, [0, 0, 0])
        d[0] += 1
        d[1] += n
        if not ok and rn:
            d[2] += 1
    for b in sorted(byb, key=lambda x: -byb[x][1]):
        print(f'GLYPH {b} distinct={byb[b][0]} occ={byb[b][1]} missing={byb[b][2]}')
    if missing:
        sample = ' '.join('%s(U+%04X)' % (chr(c), c) for c in missing[:12])
        print(f'GLYPH missing_cp {sample}')
    print(f'SUM glyph distinct={len(rows)} missing={len(missing)} out={a.out} '
          f'fonts={len(cov)} noto_all={int(a.noto_all)}')
    return 0 if not missing else 3


if __name__ == '__main__':
    sys.exit(main())
