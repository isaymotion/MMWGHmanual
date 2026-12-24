"""Pass 14 QA: fill-in forms (all 17 render, typing saves, calc works, print state) + compact top bar + tab bar.
usage: qa14.py <app>"""
import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
root=sys.argv[1]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8774),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8774/'; Q=root+'/_qa/'; os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for w,size in ((390,'100'),(390,'130'),(375,'130'),(320,'115')):
            pg=await b.new_page(viewport={'width':w,'height':844}); pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(U); await pg.evaluate(f"localStorage.setItem('mrm:v1:textSize',JSON.stringify('{size}'))"); await pg.reload(); await pg.wait_for_timeout(400)
            tops=await pg.evaluate("['menu-btn','nav-back','nav-fwd','textSizeBtn','theme-btn'].map(i=>Math.round(document.getElementById(i).getBoundingClientRect().top))")
            sy=await pg.evaluate("Math.round(document.getElementById('q').getBoundingClientRect().top)")
            hh=await pg.evaluate("Math.round(document.querySelector('.topbar').getBoundingClientRect().height)")
            print(f'topbar w{w} size{size}: button tops {tops} search top {sy} bar height {hh} brand "{await pg.locator(".brand__name").inner_text()}"')
            await pg.screenshot(path=Q+f'top-{w}-{size}.png', clip={'x':0,'y':0,'width':w,'height':160}); await pg.close()
        pg=await b.new_page(viewport={'width':390,'height':844}); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(U); await pg.wait_for_timeout(300)
        print('tabs', await pg.locator('.tabbar [data-tab]').all_inner_texts())
        await pg.locator('.tabbar [data-tab="track"]').click(); await pg.wait_for_timeout(300); print('track tab active', await pg.locator('.tabbar .is-active').inner_text())
        await pg.goto(U+'#/forms'); await pg.wait_for_timeout(400); n=await pg.locator('.forms .toc-row').count(); print('forms listed', n)
        keys=await pg.evaluate("Array.from(document.querySelectorAll('.forms .toc-row')).map(a=>a.getAttribute('href').split('/').pop())")
        for k in keys:
            await pg.goto(U+'#/forms/'+k); await pg.wait_for_timeout(250)
            c=await pg.evaluate("({inputs:document.querySelectorAll('.fill [data-f]').length, radios:document.querySelectorAll('.fill input[type=radio]').length, calc:document.querySelectorAll('.fill [data-rate]').length, avg:document.querySelectorAll('.fill [data-avg]').length})")
            print(' ',k,c)
        await pg.goto(U+'#/forms/a03-1'); await pg.wait_for_timeout(300)
        await pg.locator('.fill-in').first.fill('Dela Sample, Juan'); 
        rs=pg.locator('input[type=radio][value="A"]'); 
        for i in range(3): await rs.nth(i).evaluate('e=>{e.checked=true;e.dispatchEvent(new Event("change",{bubbles:true}))}')
        await pg.locator('input[type=radio][value="O"]').nth(3).evaluate('e=>{e.checked=true;e.dispatchEvent(new Event("change",{bubbles:true}))}'); await pg.wait_for_timeout(600)
        print('RCEF avg', await pg.locator('[data-avg]').first.inner_text())
        await pg.screenshot(path=Q+'f-rcef.png')
        await pg.reload(); await pg.wait_for_timeout(400); print('restored name', await pg.locator('.fill-in').first.input_value(), 'radios checked', await pg.locator('input[type=radio]:checked').count())
        await pg.goto(U+'#/forms/a03-5'); await pg.wait_for_timeout(300)
        r=pg.locator('[data-rate]'); cnt=await r.count()
        for i in range(cnt): await r.nth(i).fill('4')
        await pg.wait_for_timeout(300); print('GR total', await pg.locator('[data-total]').first.inner_text(), 'rows', cnt)
        await pg.screenshot(path=Q+'f-gr.png')
        await pg.goto(U+'#/forms/a03-4'); await pg.wait_for_timeout(300); r=pg.locator('[data-rate]'); print('oral rate inputs', await r.count())
        for i in range(await r.count()): await r.nth(i).fill('5')
        await pg.wait_for_timeout(200); print('oral totals', await pg.locator('[data-total]').all_inner_texts())
        await pg.goto(U+'#/forms/a03-11'); await pg.wait_for_timeout(300); before=await pg.locator('.fill tbody tr').count(); await pg.locator('[data-addrow]').click(); await pg.wait_for_timeout(300); print('add row', before, '->', await pg.locator('.fill tbody tr').count())
        await pg.goto(U+'#/forms/a03-9'); await pg.wait_for_timeout(300); await pg.screenshot(path=Q+'f-psy.png')
        await pg.goto(U+'#/forms/a03-1'); await pg.wait_for_timeout(300)
        await pg.evaluate("window.print=()=>{}"); await pg.locator('#fill-print').click(); await pg.emulate_media(media='print'); await pg.evaluate("document.body.classList.add('printing-fill')")
        await pg.pdf(path=Q+'f-rcef.pdf'); await pg.emulate_media(media='screen')
        await pg.goto(U+'#/s/a03'); await pg.wait_for_timeout(300); print('fill buttons on a03', await pg.locator('.fill-link').count())
        print('errors', errs); await b.close()
asyncio.run(main())
