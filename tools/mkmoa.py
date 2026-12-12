import subprocess, os
from PIL import Image
P='/mnt/user-data/uploads/MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf'
groups=[('moa-trc',246,248),('moa-aufmc',249,251),('moa-bghmc',252,256),('att-lab',257,257),('att-ecg',258,258)]
for g,a,b in groups:
    for i,p in enumerate(range(a,b+1),1):
        subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-scale-to-x','1100','-scale-to-y','-1','-png',P,'/tmp/mo'],check=True)
        f=[x for x in os.listdir('/tmp') if x.startswith('mo-') and x.endswith('.png')][0]
        im=Image.open('/tmp/'+f).convert('RGB'); os.remove('/tmp/'+f)
        im.save(f'private/{g}-{i}.webp','WEBP',quality=55,method=6)
        print(f'{g}-{i}',os.path.getsize(f'private/{g}-{i}.webp')//1024,'KB')
