"""v1.15 QA: private calendar + supervisors (locked state, import, me-picker, ics). usage: qa15.py <app> <locked> <pass>"""
import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
root, pack, pw = sys.argv[1:4]
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=root); h.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8777),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8777/'; Q=root+'/_qa/'; os.makedirs(Q,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(U+'#/track/calendar'); await pg.wait_for_timeout(400); print('locked cal', await pg.locator('.trk-lock').count())
        await pg.goto(U+'#/track/mentors'); await pg.wait_for_timeout(300); print('locked mentors', await pg.locator('.trk-lock').count())
        await pg.goto(U+'#/private'); await pg.wait_for_timeout(300); await pg.fill('#pv-pass',pw); await pg.set_input_files('#pv-file', pack); await pg.wait_for_timeout(9000)
        print('import', (await pg.locator('#pv-status').inner_text())[:60])
        await pg.goto(U+'#/track/calendar'); await pg.wait_for_timeout(500)
        print('events', await pg.locator('.cal-ev').count(), 'next', (await pg.locator('.cal-next h2').inner_text()) if await pg.locator('.cal-next').count() else None)
        await pg.select_option('#trk-me','Dr. Ma. Isabella Navarro'); await pg.wait_for_timeout(400)
        print('mine', await pg.locator('.cal-mine').inner_text())
        await pg.screenshot(path=Q+'c-cal.png')
        async with pg.expect_download() as dl: await pg.locator('#cal-all').click()
        d=await dl.value; path=await d.path(); txt=open(path).read(); print('ics', d.suggested_filename, txt.count('BEGIN:VEVENT'), 'events', 'DTSTART;VALUE=DATE:20270722' in txt)
        await pg.goto(U+'#/track/mentors'); await pg.wait_for_timeout(400); print('mentors cards', await pg.locator('.mnt').count(), '| mine:', (await pg.locator('.mnt-dl').inner_text()).replace('\n',' '))
        await pg.screenshot(path=Q+'c-mnt.png')
        await pg.goto(U+'#/track/calendar/past'); await pg.wait_for_timeout(300); print('tba', await pg.locator('.cal-ev__d:has-text("TBA")').count(), 'cajumban', await pg.locator('.cal-ev:has-text("Cajumban") .cal-ev__d').inner_text()); print('with past', await pg.locator('.cal-ev').count())
        print('errors', errs); await b.close()
asyncio.run(main())
