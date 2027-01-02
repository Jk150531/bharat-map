import asyncio,json
from playwright.async_api import async_playwright
BASE="https://jk150531.github.io/bharat-map"
UA="Mozilla/5.0 (Linux; Android 14; RMX5062) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
Q="""()=>[...document.querySelectorAll('#gl-rivers .river-lbl')].filter(e=>getComputedStyle(e).visibility!='hidden').map(e=>e.textContent.trim())"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/local/bin/chromium",args=["--no-sandbox","--disable-dev-shm-usage"])
    for y in (1500,1526):
      row=[]
      for i in range(3):
        pg=await b.new_page(viewport={"width":393,"height":851},device_scale_factor=1,is_mobile=True,has_touch=True,user_agent=UA)
        await pg.goto(f"{BASE}/index.html?year={y}&lang=zh",wait_until="load")
        await pg.wait_for_timeout(4000)
        v=await pg.evaluate(Q)
        row.append(len(v))
        await pg.close()
      print(y,"dsf1 riv x3 =",row)
    await b.close()
asyncio.run(main())
