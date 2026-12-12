import asyncio,sys
from playwright.async_api import async_playwright
TS=[float(x) for x in sys.argv[1:]]
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=await b.new_page(viewport={'width':1080,'height':1920})
    msgs=[];pg.on('pageerror',lambda e:msgs.append(str(e)))
    await pg.goto('file://REEL_HTML');await pg.wait_for_timeout(500)
    for t in TS:
      await pg.evaluate(f"setT({t})");await pg.wait_for_timeout(60)
      await pg.screenshot(path=f'pv_{t}.jpg',type='jpeg',quality=80)
    print(msgs);await b.close()
asyncio.run(m())
