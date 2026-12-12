import asyncio,os,subprocess
from playwright.async_api import async_playwright
FPS=30;N=round(27.6*FPS);K=6;ch=[(i*N//K,(i+1)*N//K) for i in range(K)]
async def part(b,i,a,z):
    pg=await b.new_page(viewport={'width':1080,'height':1920});await pg.goto('file://REEL_HTML');await pg.wait_for_timeout(500)
    d=f'g{i}';os.makedirs(d,exist_ok=True)
    for k,f in enumerate(range(a,z)):
        await pg.evaluate(f"setT({f/FPS})");await pg.screenshot(path=f'{d}/{k:05d}.jpg',type='jpeg',quality=92)
    await pg.close()
    r=subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',f'{d}/%05d.jpg','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',f'tmp{i}.mp4'])
    if r.returncode==0: os.rename(f'tmp{i}.mp4',f'c{i}.mp4')
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        await asyncio.gather(*[part(b,i,a,z) for i,(a,z) in enumerate(ch)]);await b.close()
asyncio.run(m())
