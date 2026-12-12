import sys,subprocess,time
from playwright.sync_api import sync_playwright
root=sys.argv[1]; out=sys.argv[2]; routes=sys.argv[3].split(',')
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
errs=[]
with sync_playwright() as p:
  b=p.chromium.launch()
  for theme in ['light','dark']:
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'font' not in m.text.lower() and 'ERR_' not in m.text else None)
    pg.goto('http://localhost:8765/#/');pg.evaluate(f"localStorage.setItem('mrm:v1:theme',JSON.stringify('{theme}'))");pg.reload();pg.wait_for_timeout(500)
    for r in routes:
      pg.goto('http://localhost:8765/'+r);pg.wait_for_timeout(400)
      n=r.strip('#/').replace('/','_') or 'home'
      pg.screenshot(path=f'{out}/{n}-{theme}.png')
      t=pg.inner_text('main')
      if 'not found' in t.lower()[:200]: errs.append('missing '+r)
    pg.close()
  b.close()
srv.terminate();print('errors',errs)
