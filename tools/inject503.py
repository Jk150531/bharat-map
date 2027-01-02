#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""短链 503 降级自证：把 data/snap/*.json 全部打成 aka 真实 503 纯文本，连打两次，看还能不能出图。

用法：
  python3 tools/inject503.py <base> [次数] [--w 393 --h 851 --dsf 1 --year 1500] [--nofb]

  base  本地副本 http://127.0.0.1:8987 或线上 https://jk150531.github.io/bharat-map
  次数  默认 2（总管卡要求「注入 503 两次仍能出图」）

判据（每个 run 打印一行 + JSON）：
  - 降级期：右栏有内容、地理/河名在、pageerror=0（政权名允许 0，冷启动没有「上一帧」可接）
  - 放通后 30 s 窗口内要恢复：政权名 > 0 且 recPending 归零

注入体就是 aka 短链偶发故障时真正返回的那串纯文本：
  upstream connect error or disconnect/reset before headers. reset reason: connection failure
注意：必须连同源兜底 `fb=1` 一起打 503，只打 CDN 那层测不到兜底逻辑。
"""
import asyncio, json, sys

from playwright.async_api import async_playwright

UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
BODY = ("upstream connect error or disconnect/reset before headers. "
        "reset reason: connection failure")

MEASURE = """() => {const c=s=>[...document.querySelectorAll(s)]
   .filter(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>=1).length;
 const st=(window.__SNAPSTAT&&window.__SNAPSTAT())||null;
 return {pol:c('#gl-labels text'), sites:c('#gl-sites g.site-tag'), geo:c('#gl-phys text'),
         riv:c('#gl-rivers .river-lbl'),
         panel:(document.querySelector('#panel')||document.body).innerText.length>80,
         lastok:!!window.__LASTOK, build:(window.__BUILD||''), stat:st};}"""

CHROME = "/usr/local/bin/chromium"


def parse_args(argv):
    base = argv[1] if len(argv) > 1 else "http://127.0.0.1:8987"
    runs = int(argv[2]) if len(argv) > 2 and argv[2].isdigit() else 2
    opt = {"w": 393, "h": 851, "dsf": 1, "year": 1500, "warm": 0}
    for i, a in enumerate(argv):
        if a in ("--w", "--h", "--dsf", "--year") and i + 1 < len(argv):
            opt[a[2:]] = int(argv[i + 1])
    opt["warm"] = 1 if "--warm" in argv else 0
    return base, runs, opt


async def one_run(br, base, idx, opt):
    ctx = await br.new_context(viewport={"width": opt["w"], "height": opt["h"]},
                               device_scale_factor=opt["dsf"], is_mobile=True,
                               user_agent=UA, service_workers="block")
    pg = await ctx.new_page()
    errs, hits = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:120]))

    async def block(route):
        hits.append(route.request.url.split("/")[-1][:32])
        await route.fulfill(status=503, body=BODY,
                            headers={"content-type": "text/plain"})

    if opt["warm"]:                      # 先正常载一帧，攒出「上一帧」，再拦 503 整页重载
        await pg.goto(f"{base}/index.html?year={opt['year']}&lang=zh",
                      wait_until="domcontentloaded")
        await pg.wait_for_timeout(8000)
        await pg.route("**/data/snap/*.json*", block)
        await pg.reload(wait_until="domcontentloaded")
    else:
        await pg.route("**/data/snap/*.json*", block)
        await pg.goto(f"{base}/index.html?year={opt['year']}&lang=zh",
                      wait_until="domcontentloaded")
    await pg.wait_for_timeout(9000)
    deg = await pg.evaluate(MEASURE)

    await pg.unroute("**/data/snap/*.json*")
    rec, aft = None, deg
    for t in range(31):
        await pg.wait_for_timeout(1000)
        d = await pg.evaluate(MEASURE)
        if d["pol"] > 0 and d["stat"] and d["stat"]["recPending"] == 0:
            rec, aft = t + 1, d
            break
    await ctx.close()

    ok = (deg["panel"] and deg["geo"] > 0 and deg["riv"] > 0 and not errs
          and rec is not None and aft["pol"] > 0)
    mode = "warm(先正常载一帧再重载503)" if opt["warm"] else "cold(冷启动全程503)"
    line = (f"RUN {idx} | {mode} | {opt['w']}x{opt['h']} dsf{opt['dsf']} 帧{opt['year']} 503(含fb=1,{len(hits)}次拦截) "
            f"| 降级: pol={deg['pol']} sites={deg['sites']} geo={deg['geo']} riv={deg['riv']} "
            f"panel={int(deg['panel'])} lastok={int(deg['lastok'])} stat={json.dumps(deg['stat'], ensure_ascii=False)} "
            f"| pageerror={len(errs)} | 放通后 {rec}s → pol={aft['pol']} sites={aft['sites']} "
            f"recPending={(aft['stat'] or {}).get('recPending')} | {'PASS' if ok else 'FAIL'}")
    return ok, line, {"run": idx, "degraded": deg, "recovered_in_s": rec, "after": aft,
                      "reqs_blocked": len(hits), "pageerrors": errs[:2]}


async def main():
    base, runs, opt = parse_args(sys.argv)
    print(f"# inject503 base={base} runs={runs} viewport={opt['w']}x{opt['h']} dsf{opt['dsf']}")
    print(f"# 注入: GET **/data/snap/*.json* → 503 text/plain 「{BODY[:48]}…」")
    allok = True
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path=CHROME,
                                     args=["--no-sandbox", "--disable-dev-shm-usage"])
        for i in range(1, runs + 1):
            ok, line, data = await one_run(br, base, i, opt)
            allok = allok and ok
            print(line, flush=True)
            print("JSON " + json.dumps(data, ensure_ascii=False), flush=True)
        await br.close()
    print("RESULT " + ("PASS" if allok else "FAIL"))
    sys.exit(0 if allok else 1)


asyncio.run(main())
