import asyncio,json
from playwright.async_api import async_playwright
HTML404="<!doctype html><html><body><h1>Not Found</h1></body></html>"
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path="/usr/local/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
        ctx=await br.new_context(viewport={"width":393,"height":851},is_mobile=True,service_workers="block")
        pg=await ctx.new_page()
        log=[]
        pg.on("console",lambda m: log.append("CONSOLE %s %s"%(m.type,m.text[:120])))
        pg.on("pageerror",lambda e: log.append("PAGEERR %s"%str(e)[:120]))
        pg.on("requestfailed",lambda r: log.append("REQFAIL %s %s"%(r.url[-60:],r.failure)))
        pg.on("response",lambda r: log.append(("RESP %d %s"%(r.status,r.url[-70:])) if (r.status>=400 or "/data/" in r.url) else None))
        async def h(route):
            await route.fulfill(status=404,body=HTML404,headers={"content-type":"text/html"})
        await pg.route("**aka.doubaocdn.com/**",h)
        U="https://jk150531.github.io/bharat-map/fast.html?year=1500&lang=zh&cb="
        for att in range(1,5):
            try:
                r=await pg.goto(U+str(att),wait_until="load",timeout=90000)
                if r and r.status<400: print("PAGE ok att=%d status=%d"%(att,r.status)); break
                print("PAGE retry att=%d status=%s"%(att,r.status if r else "?"))
            except Exception as e:
                print("PAGE retry att=%d err=%s"%(att,str(e)[:60]))
        await pg.wait_for_timeout(6000)
        st=await pg.evaluate("()=>({b:window.__BUILD||'',fr:!!window.fetch, pol:document.querySelectorAll('#gl-labels text').length, sites:document.querySelectorAll('#gl-sites g.site-tag').length, geo:document.querySelectorAll('#gl-phys text').length, steps:(window.__STEPS||'')})")
        print(json.dumps(st,ensure_ascii=False))
        for l in log[:40]: print(l)
        await br.close()
asyncio.run(main())
