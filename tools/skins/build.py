"""Build js/skins.js from palettes.py + skins.template.js. usage: python3 build.py <app>/js/skins.js"""
import json,sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from palettes import P,ORDER
def mix(a,b,t=.5):
    a=[int(a[i:i+2],16) for i in (1,3,5)];b=[int(b[i:i+2],16) for i in (1,3,5)]
    return '#'+''.join('%02X'%round(x+(y-x)*t) for x,y in zip(a,b))
def vars_(c):
    return {'night':c['night'],'night-deep':c['nightDeep'],'night-ink':c['nightInk'],'night-ink-2':c['nightInk2'],'paper':c['paper'],'surface':c['surface'],
     'tint':c['tint'],'side':mix(c['paper'],c['tint']),'ink':c['ink'],'ink-2':c['ink2'],'ink-3':c['ink3'],'rule':c['rule'],'accent':c['accent'],'accent-ink':c['accentInk'],
     'focus':c['accent'],'mark':c['mark'],'upd-bg':c['tint'],'leaf-ink':c['accent'],'hero-a':c['tint'],'hero-b':mix(c['tint'],c['surface']),'hero-c':mix(c['paper'],c['tint']),
     'petal-a':mix(c['paper'],c['tint']),'petal-b':c['tint']}
out={}
for k in ORDER[1:]:
    v=P[k]; e={'name':v['name']}
    for m in ('light','dark'):
        if m in v: e[m]=vars_(v[m])
    if v.get('fixed'): e['fixed']=v['fixed']
    if v.get('pixel'): e['pixel']=True
    if v.get('lightChrome'): e['lightChrome']=True
    out[k]=e
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'skins.template.js')).read().replace('/*DATA*/{}',json.dumps(out,separators=(',',':')))
open(sys.argv[1],'w').write(src); print('wrote',sys.argv[1],len(src))
