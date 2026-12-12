import os, json
from PIL import Image
ranges=[('tan',109,116),('reyes',117,118),('cruzada',119,120),('kelemen',121,122),('lindain',123,126),('rivera',127,131),('sagabaen',132,134),('cruz',135,137),('concepcion',138,140),('galicia',141,144),('yuchua',145,146),('tayaomejia',147,149),('campos',150,151),('rabadon',152,153),('ulpindo',154,156)]
os.makedirs('cvwebp',exist_ok=True); cv={}
for fid,a,b in ranges:
    keys=[]
    for i,p in enumerate(range(a,b+1),1):
        im=Image.open(f'cvimg/p{p}.jpg'); im=im.convert('RGB') if im.mode!='L' else im
        k=f'cv-{fid}-{i}'; im.save(f'cvwebp/{k}.webp','WEBP',quality=50,method=6); keys.append(k)
    cv['fac-'+fid]={'cv':keys,'pdf':[a,b],'printed':[a-1,b-1]}
json.dump(cv,open('cvmap.json','w'),indent=0)
print(sum(len(v['cv']) for v in cv.values()))
