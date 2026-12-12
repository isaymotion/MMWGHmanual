import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
root=sys.argv[1]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8769),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8769/#/s/a03/13'); await pg.wait_for_timeout(700)
        d=pg.locator('#s-13 ~ details.formpages').first
        await d.locator('summary').click(); await pg.wait_for_timeout(800)
        await d.scroll_into_view_if_needed(); await pg.screenshot(path=root+'/_qa/c-form.png')
        print('imgs', await d.locator('img').count())
        await pg.evaluate("window.print=()=>{window.__printed=document.body.classList.contains('printing-form')}")
        await d.locator('[data-print-form]').click(); await pg.wait_for_timeout(1200)
        print('print called with class:', await pg.evaluate('window.__printed'))
        await pg.goto('http://127.0.0.1:8769/#/s/a05'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/c-a05.png')
        print('errors',errs); await b.close()
asyncio.run(main())
