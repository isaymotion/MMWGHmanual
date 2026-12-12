import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
root=sys.argv[1]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8768),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8768/#/s/a02'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/b-s07.png')
        await pg.goto('http://127.0.0.1:8768/#/s/a02/17'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/b-s08.png')
        await pg.goto('http://127.0.0.1:8768/#/search/electroencephalograpy'); await pg.wait_for_timeout(400); print('AI search', await pg.locator('.result').count())
        print('errors',errs); await b.close()
asyncio.run(main())
