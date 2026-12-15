"""Contrast-check every skin palette (text and buttons need 4.5:1). usage: python3 check.py"""
import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from palettes import P
def L(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=0.03928 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    a,b=L(a),L(b); return (max(a,b)+0.05)/(min(a,b)+0.05)
pairs=[('ink','paper'),('ink','surface'),('ink2','surface'),('ink2','paper'),('ink3','surface'),('ink3','paper'),('ink','tint'),('ink2','tint'),('accent','surface'),('accent','paper'),('accentInk','accent'),('nightInk','night'),('nightInk2','night'),('nightInk','nightDeep'),('ink','mark')]
bad=0
for k,v in P.items():
    for mode in ('light','dark'):
        if mode not in v: continue
        p=v[mode]
        for a,b in pairs:
            r=cr(p[a],p[b])
            if r<4.5: bad+=1; print(f'{k:9}{mode:6}{a}/{b} {r:.2f}')
print('fails',bad)
