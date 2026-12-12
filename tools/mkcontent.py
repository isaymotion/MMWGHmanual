"""Convert reviewed batchN_qa.json / batchN_quiz.json into data/answers-N.js / data/quiz-N.js.
usage: mkcontent.py <N> "<label for comment>" [app=/home/claude/mmwghmanual]"""
import json, sys, glob, re
n, label = sys.argv[1], sys.argv[2]; app = sys.argv[3] if len(sys.argv) > 3 else '/home/claude/mmwghmanual'
C='/home/claude/content/'
qa=json.load(open(f'{C}batch{n}_qa.json')); qz=json.load(open(f'{C}batch{n}_quiz.json'))
seen=set()
for f in glob.glob(app+'/data/answers-*.js')+glob.glob(app+'/data/quiz-*.js'):
    if re.search(rf'-(?:{n})\.js$', f): continue
    seen |= set(re.findall(r'"id": "([^"]+)"', open(f).read()))
for x in qa: assert x['id'] not in seen and x['q'] and x['a'] and x['sec'], x['id']
for x in qz:
    assert x['id'] not in seen, x['id']
    assert len(x['options'])==4 and 0<=x['answer']<4 and len(set(x['options']))==4, x['id']
assert len({x['id'] for x in qa})==len(qa) and len({x['id'] for x in qz})==len(qz)
open(f'{app}/data/answers-{n}.js','w').write(f'/* Quick answers, batch {n}: {label}. Written from the manual text only; each links to its subsection. */\n(window.MANUAL_QA = window.MANUAL_QA || []).push(\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in qa)+'\n);\n')
open(f'{app}/data/quiz-{n}.js','w').write(f'/* Quiz, batch {n}: {label}. answer = index of the correct option; level 1 = orientation basics. */\n(window.MANUAL_QUIZ = window.MANUAL_QUIZ || []).push(\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in qz)+'\n);\n')
# register in index.html + sw.js
h=open(app+'/index.html').read(); w=open(app+'/sw.js').read()
for kind in ('answers','quiz'):
    tag=f'<script src="data/{kind}-{n}.js"></script>'
    if tag not in h: h=h.replace('<script src="js/app.js"></script>', tag+'\n<script src="js/app.js"></script>')
    ent=f"'./data/{kind}-{n}.js'"
    if ent not in w: w=w.replace("'./data/sections/a09.js',", "'./data/sections/a09.js', "+ent+",")
open(app+'/index.html','w').write(h); open(app+'/sw.js','w').write(w)
print(len(qa),'answers',len(qz),'quiz →', f'answers-{n}.js quiz-{n}.js registered')
