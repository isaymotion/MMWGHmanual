# Pass 8: render CV pages (PDF 109-156) to cvimg/*.jpg; then mkcv2.py converts to cvwebp/cv-<fac>-<n>.webp + cvmap.json
import subprocess,sys,os
from PIL import Image
P='/mnt/user-data/uploads/MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf'
os.makedirs('cvimg',exist_ok=True)
for p in range(109,157):
    subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-scale-to-x','1000','-scale-to-y','-1','-png',P,'/tmp/cv'],check=True)
    f=[x for x in os.listdir('/tmp') if x.startswith('cv-') and x.endswith('.png')][0]
    im=Image.open('/tmp/'+f).convert('RGB'); os.remove('/tmp/'+f)
    hsv=im.convert('HSV').resize((200,280)); col=sum(1 for _,s,v in hsv.getdata() if s>110 and v>60)
    out=im if col>1500 else im.convert('L')
    out.save(f'cvimg/p{p}.jpg',quality=55,optimize=True)
    print(p,'color' if col>1500 else 'gray',os.path.getsize(f'cvimg/p{p}.jpg')//1024,'KB')
