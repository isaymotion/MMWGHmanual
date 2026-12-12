import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
root, pack, pw = sys.argv[1], sys.argv[2], sys.argv[3]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8767),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8767/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        import os; os.makedirs(root+'/_qa',exist_ok=True)
        await pg.goto(U+'#/s/s05/5.5'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/a-s05-locked.png')
        await pg.goto(U+'#/private'); await pg.wait_for_timeout(300)
        await pg.fill('#pv-pass','wrong-pass'); await pg.set_input_files('#pv-file', pack); await pg.wait_for_timeout(4000)
        print('wrong:', await pg.locator('#pv-status').inner_text())
        await pg.fill('#pv-pass',pw); await pg.set_input_files('#pv-file', pack); await pg.wait_for_timeout(5000)
        print('right:', await pg.locator('#pv-status').inner_text())
        await pg.screenshot(path=root+'/_qa/a-priv.png')
        await pg.goto(U+'#/s/s05/5.5'); await pg.wait_for_timeout(800)
        print('photos', await pg.locator('img.person__photo').count(), 'bios', await pg.locator('.person__bio').count())
        await pg.locator('.person__bio summary').first.click(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=root+'/_qa/a-s05.png')
        await pg.goto(U+'#/s/s12'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/a-s12.png')
        await pg.goto(U+'#/s/s06/6.4'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/a-s06.png')
        tbl=pg.locator('table').nth(5); await tbl.scroll_into_view_if_needed(); await pg.wait_for_timeout(200); await pg.screenshot(path=root+'/_qa/a-s06map.png')
        await pg.goto(U+'#/s/s06/6.5'); await pg.wait_for_timeout(700); await pg.screenshot(path=root+'/_qa/a-s065.png')
        await pg.goto(U+'#/search/Kelemen'); await pg.wait_for_timeout(400); print('search', await pg.locator('.result').count())
        print('errors', errs); await b.close()
asyncio.run(main())
