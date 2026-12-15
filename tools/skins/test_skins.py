# usage: test_skins.py <app dir> <outdir> <storage prefix>
import sys,subprocess,time,json
from playwright.sync_api import sync_playwright
root,out,pref=sys.argv[1:4]
srv=subprocess.Popen(['python3','-m','http.server','8771','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
errs=[];res={}
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844})
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'font' not in m.text.lower() and 'ERR_' not in m.text else None)
  pg.goto('http://localhost:8771/');pg.wait_for_timeout(800)
  pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
  btn=pg.query_selector('#textSizeBtn'); bb=btn.bounding_box(); pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2);pg.wait_for_timeout(300)
  n=pg.eval_on_selector_all('input[name=skin]','e=>e.length'); res['swatches']=n
  pg.screenshot(path=f'{out}/panel-app.png')
  for sk in ['lcd','sunset']:
    pg.evaluate(f"(()=>{{var i=document.querySelector('#textSizePanel input[value={sk}]');i.checked=true;i.dispatchEvent(new Event('change',{{bubbles:true}}))}})()");pg.wait_for_timeout(300)
    pg.screenshot(path=f'{out}/panel-{sk}.png')
  res['stored']=pg.evaluate(f"localStorage.getItem('{pref}skin')")
  pg.reload();pg.wait_for_timeout(600)
  res['afterReload']=pg.evaluate("document.documentElement.getAttribute('data-skin')")
  res['meta']=pg.evaluate("document.querySelector('meta[name=theme-color]').content")
  for theme in ['light','dark']:
    for sk in ['app','lcd','retro','indigo','pastel','sepia','contrast','oled','ube','mango','jeepney','sunset']:
      pg.evaluate(f"Skins.set('{sk}');document.documentElement.setAttribute('data-theme','{theme}')");pg.wait_for_timeout(120)
      pg.screenshot(path=f'{out}/home-{sk}-{theme}.png')
  res['metaDark']=pg.evaluate("document.querySelector('meta[name=theme-color]').content")
  pg.evaluate("Skins.set('app')");res['appStored']=pg.evaluate(f"localStorage.getItem('{pref}skin')")
  b.close()
srv.terminate();print(json.dumps(res),'errors',errs)
