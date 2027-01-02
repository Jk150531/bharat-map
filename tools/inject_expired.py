#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""短链「全过期」自证：把 aka.doubaocdn.com 的 5 条首包短链全打成 404 + HTML 错误页，
看站点还能不能出图。

为什么要单独测 404：503（upstream connect error，纯文本）已经测过，走的是 jget 的
`!r.ok → catch → 同源重取`。短链**到期**时 aka 回的是 404/410，形态不同、且底图不是走
jget 而是直接写进 <image href>，没有第二跳——这条从来没验过。

用法：
  python3 tools/inject_expired.py <base> [--w 393 --h 851 --dsf 1 --year 1500] [--same-origin-too]

  --same-origin-too  连 github.io 同源兜底也打 404（极端档：证明「兜底没了会怎样」）

判据：
  正常档  底图 req 命中 aka 且 200，首屏 t_ready 记基准
  404 档  出图（geo/riv > 0）、pageerror=0、底图走同源兜底（或如实记为缺失）、t_ready 增量
  极端档  只记录事实，不判失败（这是「兜底也没了」的边界，本来就会白）
"""
import asyncio, json, sys, time

from playwright.async_api import async_playwright

UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
HTML404 = ("<!doctype html><html><head><title>404</title></head><body>"
           "<h1>Not Found</h1><p>The requested URL was not found on this server.</p>"
           "</body></html>")
UA_DESKTOP = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
              "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
CHROME = "/usr/local/bin/chromium"

MEASURE = """() => {const c=s=>[...document.querySelectorAll(s)]
   .filter(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>=1).length;
 const im=[...document.querySelectorAll('image')].map(e=>e.getAttribute('href')||e.getAttributeNS('http://www.w3.org/1999/xlink','href')||'');
 const svg=document.querySelector('#map,#gl,svg');
 return {pol:c('#gl-labels text'), sites:c('#gl-sites g.site-tag'), geo:c('#gl-phys text'),
         riv:c('#gl-rivers .river-lbl'),
         panel:(document.querySelector('#panel')||document.body).innerText.length>80,
         imgs:im.filter(Boolean).map(u=>u.split('/').pop().slice(0,28)),
         svgPx: svg? Math.round(svg.getBoundingClientRect().width)+'x'+Math.round(svg.getBoundingClientRect().height):'0x0',
         build:(window.__BUILD||'')};}"""


def parse_args(argv):
    base = argv[1] if len(argv) > 1 else "https://jk150531.github.io/bharat-map"
    opt = {"w": 393, "h": 851, "dsf": 1, "year": 1500, "page": "index.html", "ua": "mobile", "ready_s": 10}
    for i, a in enumerate(argv):
        if a in ("--w", "--h", "--dsf", "--year") and i + 1 < len(argv):
            opt[a[2:]] = int(argv[i + 1])
        if a == "--page" and i + 1 < len(argv):
            opt["page"] = argv[i + 1]
        if a == "--ready-s" and i + 1 < len(argv):
            opt["ready_s"] = float(argv[i + 1])   # 就绪等待窗（秒），默认 10
        if a == "--ua" and i + 1 < len(argv):
            opt["ua"] = argv[i + 1]          # mobile(默认) | desktop
    return base, opt, ("--same-origin-too" in argv)


async def one_run(br, base, opt, mode):
    ctx = await br.new_context(viewport={"width": opt["w"], "height": opt["h"]},
                               device_scale_factor=opt["dsf"],
                               is_mobile=(opt["ua"] != "desktop"),
                               user_agent=(UA_DESKTOP if opt["ua"] == "desktop" else UA),
                               service_workers="block")
    pg = await ctx.new_page()
    errs, aka_hits, same_hits = [], [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:120]))

    async def aka404(route):
        aka_hits.append(route.request.url.split("/")[-1][:24])
        await route.fulfill(status=404, body=HTML404, headers={"content-type": "text/html"})

    async def same404(route):
        same_hits.append(route.request.url.split("/")[-1][:24])
        await route.fulfill(status=404, body=HTML404, headers={"content-type": "text/html"})

    if mode in ("404", "extreme"):
        await pg.route("**aka.doubaocdn.com/**", aka404)
    if mode == "extreme":
        await pg.route("**/bharat-map/**", same404)

    t0 = time.time()
    pg_path = opt.get("page", "index.html")
    # &cb= 缓存穿透 + 非 200 重试：Pages 边缘偶发对同一 URL 返 503/空白（本线 01-01 21:5x / 22:2x 都踩到），
    # 单次 503 会拿回空文档 → build='' svg=0x0 t_ready=T-OVER，看着像站点崩了。判据：只有 http==200 才继续等就绪。
    _resp, doc_status, tries = None, 0, 0
    for tries in range(1, 4):
        _u = (f"{base}/{pg_path}?year={opt['year']}&lang=zh"
              f"&cb={int(time.time()*1000)}{tries if tries > 1 else ''}")
        try:
            _resp = await pg.goto(_u, wait_until="domcontentloaded", timeout=45000)
            doc_status = _resp.status if _resp else 0
        except Exception:
            doc_status = 0
        if doc_status == 200:
            break
        await pg.wait_for_timeout(1200 * tries)
    ready = None
    for _ in range(max(1, int(opt["ready_s"] * 4))):
        await pg.wait_for_timeout(250)
        d = await pg.evaluate(MEASURE)
        if d["geo"] > 0 and d["riv"] > 0 and d["sites"] > 0:
            ready = round(time.time() - t0, 2)
            break
    await pg.wait_for_timeout(2500)
    fin = await pg.evaluate(MEASURE)
    await ctx.close()
    return {"mode": mode, "t_ready": ready, "http": doc_status, "tries": tries, "d": fin, "pageerrors": errs[:3],
            "aka_blocked": len(aka_hits), "same_blocked": len(same_hits),
            "relief_via_aka": any("relief" in u for u in fin["imgs"])}


async def main():
    base, opt, same_too = parse_args(sys.argv)
    print(f"# inject_expired base={base} page={opt.get('page','index.html')} {opt['w']}x{opt['h']} dsf{opt['dsf']} ua={opt['ua']} 帧{opt['year']}")
    print("# 注入: GET https://aka.doubaocdn.com/** → 404 text/html（短链到期真实形态）")
    modes = ["normal", "404"] + (["extreme"] if same_too else [])
    out = []
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=CHROME,
                                     args=["--no-sandbox", "--disable-dev-shm-usage"])
        for m in modes:
            r = await one_run(br, base, opt, m)
            d = r["d"]
            # 2027-01-01 修：t_ready=None 表示等待窗内没就绪，不能当 PASS（此前 "None" 被静默判过）
            ok = (r["http"] == 200 and r["t_ready"] is not None and d["geo"] > 0 and d["riv"] > 0
                  and d["sites"] > 0 and not r["pageerrors"])
            r["pass"] = ok
            out.append(r)
            print(f"RUN {m:8s} http={r['http']} tries={r['tries']} t_ready={r['t_ready'] if r['t_ready'] is not None else 'T-OVER'}s pol={d['pol']} sites={d['sites']} "
                  f"geo={d['geo']} riv={d['riv']} panel={int(d['panel'])} svg={d['svgPx']} "
                  f"build={d['build']} relief_via_aka={int(r['relief_via_aka'])} "
                  f"aka_blocked={r['aka_blocked']} same_blocked={r['same_blocked']} "
                  f"pageerror={len(r['pageerrors'])} | {'PASS' if ok else 'FAIL'}", flush=True)
            if r["pageerrors"]:
                print("  err: " + " | ".join(r["pageerrors"]), flush=True)
        await br.close()
    base_ok = out[0]["pass"]
    e404 = out[1]["pass"]
    # 判据：正常档与 404 档都要 PASS；底图 inline 在 aka 上属已知缺口，记事实不判失败
    verdict = base_ok and e404
    print("RESULT " + ("PASS" if verdict else "FAIL"))
    print("JSON " + json.dumps(out, ensure_ascii=False))
    sys.exit(0 if verdict else 1)


asyncio.run(main())
