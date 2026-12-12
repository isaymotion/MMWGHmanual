import subprocess, re, json
PDF='/mnt/user-data/uploads/MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf'
out=[]
for pg in range(22,37):
    # header box (right of photo) and body via bbox crop
    hdr=subprocess.run(['pdftotext','-f',str(pg),'-l',str(pg),'-x','250','-y','60','-W','330','-H','300','-raw',PDF,'-'],capture_output=True,text=True).stdout
    body=subprocess.run(['pdftotext','-f',str(pg),'-l',str(pg),'-x','0','-W','596','-y','300','-H','520','-raw',PDF,'-'],capture_output=True,text=True).stdout
    hl=[l.strip().replace('​','') for l in hdr.split('\n') if l.strip() and not re.fullmatch(r'\d+',l.strip()) and '5.5. Roster' not in l]
    b=' '.join(l.strip() for l in body.split('\n') if l.strip() and not re.fullmatch(r'\d+',l.strip()))
    out.append({'page':pg,'hdr':hl,'bio':b.replace('​','')})
json.dump(out,open('/home/claude/faculty_raw.json','w'),indent=1,ensure_ascii=False)
for o in out: print(o['page'],o['hdr']); print('   BIO:',o['bio'][:90],'…',o['bio'][-60:])
