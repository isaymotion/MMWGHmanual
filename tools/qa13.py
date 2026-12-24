"""Pass 13 QA: My residency checklist + research tracker. usage: qa13.py <app>"""
import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
root=sys.argv[1]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8773),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8773/'; Q=root+'/_qa/'; os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(U+'#/track'); await pg.wait_for_timeout(400); await pg.screenshot(path=Q+'k-intro.png')
        await pg.locator('input[name="trkYear"][value="1"]').click(force=True); await pg.wait_for_timeout(300)
        print('items', await pg.locator('[data-trk]').count(), await pg.locator('.trk-count').inner_text())
        for i in range(3): await pg.locator('[data-trk]').nth(i).click(); await pg.wait_for_timeout(120)
        print('after ticks', await pg.locator('.trk-count').inner_text(), 'focus', await pg.evaluate("document.activeElement.getAttribute('data-trk')"))
        await pg.screenshot(path=Q+'k-y1.png')
        await pg.locator('input[name="trkYear"][value="3"]').click(force=True); await pg.wait_for_timeout(300)
        print('y3 groups', await pg.locator('.trk-group__h').all_inner_texts())
        await pg.goto(U+'#/track/research'); await pg.wait_for_timeout(300); await pg.screenshot(path=Q+'k-res-empty.png')
        await pg.goto(U+'#/track/research/new'); await pg.wait_for_timeout(300)
        await pg.fill('input[name="title"]','Insomnia among night-shift nurses'); await pg.select_option('select[name="stage"]','4'); await pg.fill('input[name="adviser"]','Dr. Sample'); await pg.fill('input[name="due"]','2027-02-15')
        await pg.screenshot(path=Q+'k-form.png'); await pg.locator('#rs-form button[type="submit"]').click(); await pg.wait_for_timeout(400)
        print('projects', await pg.locator('.trk-proj').count(), pg.url.split('#')[1]); await pg.screenshot(path=Q+'k-res.png')
        await pg.locator('.trk-proj').first.click(); await pg.wait_for_timeout(300); print('edit title', await pg.input_value('input[name="title"]'))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await pg.locator('[data-rs-del]').click(); await pg.wait_for_timeout(400); print('after delete', await pg.locator('.trk-proj').count())
        await pg.goto(U); await pg.wait_for_timeout(300); print('home tile', await pg.locator('.home-tools a').nth(2).inner_text()); await pg.screenshot(path=Q+'k-home.png')
        print('errors', errs); await b.close()
asyncio.run(main())
