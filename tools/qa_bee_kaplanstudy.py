import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
root='/home/claude/kaplanstudy'
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8790),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8790/'; Q='/home/claude/beeqa/'; os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(U); await pg.wait_for_timeout(4000)
        print('home tile', await pg.locator('a.tool[href="#/bee"]').count())
        await pg.goto(U+'#/bee'); await pg.wait_for_timeout(800); await pg.screenshot(path=Q+'hub.png', full_page=False)
        print('weeks', await pg.locator('.bee-week').count(), [ (await pg.locator('.bee-week .muted').nth(i*2+1).inner_text())[:40] for i in range(4)])
        await pg.goto(U+'#/bee/plan'); await pg.wait_for_timeout(600); print('plan weeks', await pg.locator('.bee-pw').count(), 'now', await pg.locator('.bee-pw.is-now').count())
        await pg.locator('[data-bd]').first.check(); await pg.wait_for_timeout(200); await pg.screenshot(path=Q+'plan.png')
        await pg.goto(U+'#/bee/rapid/w1/mix'); await pg.wait_for_timeout(500); await pg.locator('input[name="bn"][value="10"]').check(force=True); await pg.locator('input[name="bs"][value="15"]').check(force=True)
        await pg.locator('#br-go').click(); await pg.wait_for_timeout(500); await pg.screenshot(path=Q+'rapid.png')
        for i in range(10):
            if await pg.locator('[data-o]').count(): await pg.locator('[data-o]').first.click(); await pg.wait_for_timeout(100); await pg.locator('#b-next').click()
            elif await pg.locator('#b-reveal').count(): await pg.locator('#b-reveal').click(); await pg.wait_for_timeout(100); await pg.locator('[data-self="1"]').click()
            await pg.wait_for_timeout(120)
        print('result', await pg.locator('h1').first.inner_text()); await pg.screenshot(path=Q+'rapid-end.png')
        await pg.goto(U+'#/bee/rapid/ch05/mc'); await pg.wait_for_timeout(500); await pg.locator('input[name="bs"][value="15"]').check(force=True); await pg.locator('input[name="bn"][value="10"]').check(force=True); await pg.locator('#br-go').click(); await pg.wait_for_timeout(16500)
        print('timeout shows', await pg.locator('.bee-fb').inner_text() if await pg.locator('.bee-fb').count() else 'no fb')
        await pg.goto(U+'#/bee/team/all'); await pg.wait_for_timeout(500); await pg.fill('#bt-teams','1st years\n2nd years\n3rd years'); await pg.locator('input[name="tn"][value="10"]').check(force=True); await pg.locator('#bt-go').click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=Q+'team.png')
        for i in range(10):
            await pg.locator('#tt-show').click(); await pg.wait_for_timeout(80); await pg.locator('[data-team]').nth(i%3).click(); await pg.wait_for_timeout(80)
        print('team end', await pg.locator('h1').first.inner_text(), await pg.locator('.bee-final').inner_text()); await pg.screenshot(path=Q+'team-end.png')
        await pg.goto(U+'#/bee/weak'); await pg.wait_for_timeout(500); print('weak items', await pg.locator('.bee-weak li').count()); await pg.screenshot(path=Q+'weak.png')
        await pg.goto(U+'#/bee/peer'); await pg.wait_for_timeout(500); await pg.fill('#bpp','Dr. A\nDr. B\nDr. C'); await pg.locator('#bpp-save').click(); await pg.wait_for_timeout(400)
        print('sessions', await pg.locator('.bee-pw').count(), 'quiz links', await pg.locator('.bee-pw a.btn--solid').count()); await pg.screenshot(path=Q+'peer.png')
        href=await pg.locator('.bee-pw a.btn--solid').first.get_attribute('href'); await pg.goto(href); await pg.wait_for_timeout(600); print('quiz landing', await pg.locator('h1').first.inner_text())
        await pg.goto(U+'#/bee/weeks'); await pg.wait_for_timeout(500); await pg.locator('[data-bw]').first.select_option('2'); await pg.wait_for_timeout(200); print('custom', (await pg.evaluate("Object.keys(localStorage).filter(k=>/beeWeeks/.test(k)).length")))
        await pg.goto(U+'#/bee'); await pg.wait_for_timeout(500); print('hub custom note', 'own split' in await pg.locator('main').inner_text())
        print('errors', errs[:5]); await b.close()
asyncio.run(main())
