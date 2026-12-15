import sys,re,json
d=sys.argv[1]
m=open(f'{d}/data/app-meta.js').read(); old=re.search(r"version: '([0-9.]+)'",m).group(1)
a,b,c=map(int,old.split('.')); new=f'{a}.{b+1}.0'
m=m.replace(f"version: '{old}'",f"version: '{new}'",1); open(f'{d}/data/app-meta.js','w').write(m)
w=open(f'{d}/sw.js').read(); w2=w.replace(f"PREFIX + '{old}'",f"PREFIX + '{new}'",1); assert w2!=w; open(f'{d}/sw.js','w').write(w2)
c=open(f'{d}/data/changelog.js').read()
text="Colour themes: tap Aa to pick one of 12 colours for the app — App colour, Pocket LCD, 8-bit Red, Indigo, Pastel, Sepia, High contrast, OLED black, Ube, Mango, Jeepney and Manila Bay sunset. Each works in light and dark mode (Pocket LCD is light only, OLED black is dark only). Your choice is saved on this device and in backups, and is also in About › Settings."
entry="window.APP_CHANGELOG = [\n  {\n    version: '%s',\n    date: '2026-12-15',\n    title: 'Colour themes',\n    items: [\n      { type: 'feature', text: %s }\n    ]\n  }," % (new, json.dumps(text,ensure_ascii=False))
assert c.count("window.APP_CHANGELOG = [")==1; c=c.replace("window.APP_CHANGELOG = [",entry,1); open(f'{d}/data/changelog.js','w').write(c)
print(d,old,'->',new)
