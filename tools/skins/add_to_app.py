"""Add colour themes (js/skins.js) to a shared-shell isaymotion app and release a minor version.
usage: integrate.py <app dir> [--dry]"""
import sys,re,os,json,shutil,datetime
d=sys.argv[1]; dry='--dry' in sys.argv; probs=[]
js=open(f'{d}/js/app.js').read(); o=js
def sub(a,b,label,count=1):
    global js
    if js.count(a)<1: probs.append('anchor missing: '+label); return
    js=js.replace(a,b,count)
if 'Skins.init' in js: print(d,'already has skins'); sys.exit(0)
# 1 init after the first applyTheme(getTheme());
m=re.search(r"\n(\s*)applyTheme\(getTheme\(\)\);\n",js)
if not m: probs.append('applyTheme')
else:
    ind=m.group(1)
    hasdel='del: function' in js or 'del(' in js
    setter="if (v === 'app') store.del('skin'); else store.set('skin', v);" if hasdel else "store.set('skin', v);"
    ins=f"\n{ind}applyTheme(getTheme());\n{ind}/* ===== Colour themes (js/skins.js, shared across the isaymotion apps) ===== */\n{ind}if (window.Skins) Skins.init({{ get: function () {{ return store.get('skin', 'app'); }}, set: function (v) {{ {setter} }} }});\n"
    js=js[:m.start()]+ins+js[m.end():]
# 2 Aa panel: append picker after text-size seg (inside the build() of the text-size panel)
i=js.find("panel.className = 'text-size-panel'")
if i<0: probs.append('text-size panel')
else:
    k=js.find('function open()',i)
    j=js.rfind(';',i,js.rfind('}',i,k))
    if k<0 or j<0 or k-i>4000 or 'panel.innerHTML' not in js[i:k]: probs.append('panel build')
    else:
        js=js[:j]+" + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '')"+js[j:]
# 3 change handler
m=re.search(r"(\n\s*)if\s*\(e\.target\.name\s*===\s*'textSize'\)",js)
if not m: probs.append('textSize handler')
else: js=js[:m.start()]+m.group(1)+"if (e.target.name === 'skin' && window.Skins) Skins.set(e.target.value);"+js[m.start():]
# 4 About settings picker after aboutTextSize segGroup line
m=re.search(r"segGroup\('aboutTextSize'[^\n]*\+\n",js)
if not m: probs.append('about segGroup')
else:
    line_start=js.rfind('\n',0,m.start())+1; ind=re.match(r'\s*',js[line_start:]).group(0)
    js=js[:m.end()]+ind+"(window.Skins ? Skins.pickerHTML(t('skin.title')) : '') +\n"+js[m.end():]
m=re.search(r"(\n\s*)else if\s*\(n\s*===\s*'aboutTextSize'\)",js)
if m: js=js[:m.start()]+m.group(1)+"else if (n === 'skin' && window.Skins) Skins.set(v);"+js[m.start():]
else:
    m=re.search(r"(\n\s*)if\s*\(n\s*===\s*'aboutTextSize'\)",js)
    if m: js=js[:m.start()]+m.group(1)+"if (n === 'skin' && window.Skins) Skins.set(v);"+js[m.start():]
    else: probs.append('about handler')
# t() fallback: strings
sp=f'{d}/data/strings.js'
st=open(sp).read() if os.path.exists(sp) else None
if st is not None and 'skin.title' not in st:
    WORD={'en':'Colour','tl':'Kulay','es':'Color','ja':'色','akl':'Kolor','fil':'Kulay'}
    out=[];last=0
    for mm in re.finditer(r"(\n\s*)'textsize\.title':[^\n]*",st):
        langs=re.findall(r"\n\s*'?([a-z]{2,3})'?\s*:\s*\{",st[:mm.start()])
        lg=langs[-1] if langs else 'en'
        out.append(st[last:mm.end()]+mm.group(1)+"'skin.title': '"+WORD.get(lg,'Colour')+"',"); last=mm.end()
    if not out: probs.append('strings textsize.title')
    st=''.join(out)+st[last:]
print(d,'problems:',probs)
if probs or dry: sys.exit(1 if probs else 0)
open(f'{d}/js/app.js','w').write(js)
if st is not None: open(sp,'w').write(st)
src=os.environ.get('SKINS_JS') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','starter','js','skins.js')
shutil.copy(src,f'{d}/js/skins.js')  # from dev-tools: SKINS_JS=mmwghmanual/js/skins.js
ih=open(f'{d}/index.html').read()
ih2=re.sub(r'(\n?\s*)<script src="js/app\.js',lambda mm: mm.group(1)+'<script src="js/skins.js"></script>'+mm.group(1)+'<script src="js/app.js',ih,1)
assert ih2!=ih,'index'; open(f'{d}/index.html','w').write(ih2)
sw=open(f'{d}/sw.js').read()
sw2=re.sub(r"(['\"])\./js/app\.js\1",lambda mm: mm.group(0)+", "+mm.group(1)+"./js/skins.js"+mm.group(1),sw,1)
assert sw2!=sw,'sw core'; open(f'{d}/sw.js','w').write(sw2)
print('patched')
