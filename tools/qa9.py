"""Pass 9+ QA: tab bar, answers, quiz flow, bookmarks, notes, saved, backup includes them. usage: qa9.py <app>"""
import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
root=sys.argv[1]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8772),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8772/'; Q=root+'/_qa/'; os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(U); await pg.wait_for_timeout(500); await pg.screenshot(path=Q+'t-home.png')
        print('tabs', await pg.locator('.tabbar [data-tab]').all_inner_texts())
        await pg.locator('.tabbar [data-tab="answers"]').click(); await pg.wait_for_timeout(400)
        print('answers', await pg.locator('.qa').count(), 'tab active', await pg.locator('.tabbar .is-active').inner_text())
        await pg.fill('#qa-find','mentoring'); await pg.wait_for_timeout(200)
        print('filter mentoring visible', await pg.locator('.qa:not([hidden])').count())
        await pg.fill('#qa-find',''); await pg.locator('.qa summary').first.click(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=Q+'t-answers.png')
        await pg.goto(U+'#/answers/qa-s03-01'); await pg.wait_for_timeout(500)
        print('deep link open', await pg.locator('#qa-s03-01[open]').count()); await pg.screenshot(path=Q+'t-answer-deep.png')
        await pg.locator('#qa-s03-01 [data-mark]').click(); await pg.wait_for_timeout(200)
        await pg.goto(U+'#/quiz'); await pg.wait_for_timeout(400); await pg.screenshot(path=Q+'t-quiz.png')
        await pg.goto(U+'#/quiz/basics'); await pg.wait_for_timeout(400)
        n=0
        while await pg.locator('.quiz-opt').count():
            await pg.locator('.quiz-opt').nth(n%4).click(); await pg.wait_for_timeout(80)
            if n==0: await pg.screenshot(path=Q+'t-quiz-q.png')
            await pg.locator('[data-quiz="next"]').click(); await pg.wait_for_timeout(80); n+=1
        print('answered', n, 'end:', (await pg.locator('.quiz-end h1').inner_text()))
        await pg.screenshot(path=Q+'t-quiz-end.png')
        if await pg.locator('[data-quiz="retry-wrong"]').count():
            await pg.locator('[data-quiz="retry-wrong"]').click(); await pg.wait_for_timeout(200); print('retry has', await pg.locator('.quiz-prog').inner_text())
        await pg.goto(U+'#/quiz'); await pg.wait_for_timeout(300); print('sets', await pg.locator('.quiz-set h3').all_inner_texts())
        await pg.goto(U+'#/s/s05'); await pg.wait_for_timeout(400)
        print('sub marks', await pg.locator('.sec-h__mark').count(), 'tools', await pg.locator('.sec-tools a').count())
        await pg.locator('.sec-head__mark').click(); await pg.locator('.sec-h__mark').nth(2).click()
        await pg.fill('#sec-note','Ask Doc Sample about mentor pairing.'); await pg.wait_for_timeout(800)
        print('note status', await pg.locator('#note-status').inner_text())
        await pg.locator('.sec-h__mark').first.scroll_into_view_if_needed(); await pg.screenshot(path=Q+'t-sec.png')
        await pg.goto(U+'#/saved'); await pg.wait_for_timeout(400)
        print('saved rows', await pg.locator('.saved-row').count(), 'notes', await pg.locator('.saved-note').count())
        await pg.screenshot(path=Q+'t-saved.png')
        await pg.locator('.saved-note').first.click(); await pg.wait_for_timeout(500); print('note link ->', pg.url.split('#')[1], await pg.evaluate("document.activeElement.id"))
        keys=await pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('mrm:v1:'))"); print('keys', sorted(keys))
        await pg.goto(U+'#/search/mentoring'); await pg.wait_for_timeout(300); print('search kinds', await pg.locator('.result__meta').all_inner_texts())
        await pg.emulate_media(color_scheme='dark'); await pg.evaluate("localStorage.setItem('mrm:v1:theme',JSON.stringify('dark'))")
        await pg.goto(U+'#/quiz/s03'); await pg.reload(); await pg.wait_for_timeout(400); await pg.locator('.quiz-opt').first.click(); await pg.wait_for_timeout(200); await pg.screenshot(path=Q+'t-dark-quiz.png')
        await pg.goto(U+'#/answers'); await pg.wait_for_timeout(300); await pg.locator('.qa summary').first.click(); await pg.screenshot(path=Q+'t-dark-answers.png')
        print('errors', errs); await b.close()
asyncio.run(main())
