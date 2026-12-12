"""Bump the version in app-meta.js + sw.js and add a changelog entry.
usage: release.py <x.y.z> "<title>" <items.json>   (items: [{type,text,href?}])"""
import json, re, sys
app='/home/claude/mmwghmanual'; v, title, items = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
m=open(app+'/data/app-meta.js').read(); m=re.sub(r"version: '[\d.]+'", f"version: '{v}'", m, 1); open(app+'/data/app-meta.js','w').write(m)
w=open(app+'/sw.js').read(); w2=re.sub(r"PREFIX \+ '[\d.]+'", f"PREFIX + '{v}'", w, 1); assert w2!=w or f"'{v}'" in w; open(app+'/sw.js','w').write(w2)
c=open(app+'/data/changelog.js').read()
def it(x): return "      { type: '%s', text: %s%s }" % (x['type'], json.dumps(x['text'],ensure_ascii=False), (", href: '%s'" % x['href']) if x.get('href') else '')
entry="window.APP_CHANGELOG = [\n  {\n    version: '%s',\n    date: '2026-12-12',\n    title: %s,\n    items: [\n%s\n    ]\n  }," % (v, json.dumps(title,ensure_ascii=False), ',\n'.join(it(x) for x in items))
assert f"version: '{v}'" not in c; c=c.replace("window.APP_CHANGELOG = [", entry, 1); open(app+'/data/changelog.js','w').write(c)
print('released', v)
