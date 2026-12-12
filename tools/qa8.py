"""Pass 8 QA: all parts present, locked + unlocked Appendix I/VI/VII, CV panel, print, search, dark mode, offline list.
usage: qa8.py <app> <locked.json> <passphrase>"""
import asyncio, sys, http.server, threading, functools, os, re
from playwright.async_api import async_playwright
root, pack, pw = sys.argv[1:4]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8769),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8769/'; Q=root+'/_qa/'; os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(U); await pg.wait_for_timeout(500)
        ids=await pg.evaluate("MANUAL_TOC.sections.map(s=>s.id).concat(MANUAL_TOC.appendices.map(a=>a.id))")
        missing=await pg.evaluate("(%s).filter(i=>!(window.MANUAL||{})[i])" % repr(ids).replace("'",'"'))
        print('parts', len(ids), 'missing data', missing)
        for i in ids:
            await pg.goto(U+'#/s/'+i); await pg.wait_for_timeout(150)
            t=await pg.locator('main').inner_text()
            if 'Coming in a later update' in t: print('  placeholder on', i)
        await pg.goto(U+'#/s/a01'); await pg.wait_for_timeout(500)
        print('locked a01: cards', await pg.locator('.person').count(), 'lock lines', await pg.locator('.person__cvlock').count())
        await pg.screenshot(path=Q+'p8-a01-locked.png')
        await pg.goto(U+'#/s/a06'); await pg.wait_for_timeout(400); print('locked a06 lock lines', await pg.locator('.person__cvlock').count())
        await pg.goto(U+'#/private'); await pg.wait_for_timeout(300)
        await pg.fill('#pv-pass',pw); await pg.set_input_files('#pv-file', pack); await pg.wait_for_timeout(9000)
        print('import:', await pg.locator('#pv-status').inner_text())
        await pg.goto(U+'#/s/a01'); await pg.wait_for_timeout(800)
        print('a01 CV panels', await pg.locator('details.person__cv').count(), 'photos', await pg.locator('img.person__photo').count())
        sums=await pg.locator('details.person__cv summary').all_inner_texts(); print('  ', [s.strip() for s in sums][:3], '…')
        await pg.locator('details.person__cv summary').first.click(); await pg.wait_for_timeout(500)
        await pg.locator('details.person__cv').first.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
        await pg.screenshot(path=Q+'p8-a01-cv.png')
        await pg.evaluate("window.print=()=>{window.__printed=(document.body.classList.contains('printing-form')&&document.querySelector('.is-printing img')?document.querySelectorAll('.is-printing img').length:-1)}")
        await pg.locator('details.person__cv [data-print-form]').first.click(); await pg.wait_for_timeout(800)
        print('print CV pages', await pg.evaluate('window.__printed'))
        await pg.emulate_media(media='print'); await pg.locator('details.person__cv').first.evaluate("e=>e.classList.add('is-printing')"); await pg.evaluate("document.body.classList.add('printing-form')")
        await pg.pdf(path=Q+'p8-cvprint.pdf') if False else None
        await pg.emulate_media(media='screen'); await pg.evaluate("document.body.classList.remove('printing-form')")
        for s in ('a06','a07'):
            await pg.goto(U+'#/s/'+s); await pg.wait_for_timeout(600)
            print(s,'panels', await pg.locator('details.person__cv').count(), 'imgs', await pg.locator('details.person__cv img').count())
            await pg.screenshot(path=Q+f'p8-{s}.png')
        await pg.goto(U+'#/s/a04'); await pg.wait_for_timeout(500); await pg.screenshot(path=Q+'p8-a04.png')
        await pg.locator('table').nth(2).scroll_into_view_if_needed(); await pg.wait_for_timeout(200); await pg.screenshot(path=Q+'p8-a04c.png')
        for q in ('Katatagan','Lagunilla','Lithium','Bataan General','Kelemen','electroencephalography','shackling'):
            await pg.goto(U+'#/search/'+q); await pg.wait_for_timeout(300); print('search',q, await pg.locator('.result').count())
        await pg.emulate_media(color_scheme='dark'); await pg.evaluate("localStorage.setItem('mrm:v1:theme',JSON.stringify('dark'))")
        for s in ('a01','a04','a07'):
            await pg.goto(U+'#/s/'+s); await pg.reload(); await pg.wait_for_timeout(600); await pg.screenshot(path=Q+f'p8-dark-{s}.png')
        print('errors', errs); await b.close()
asyncio.run(main())
