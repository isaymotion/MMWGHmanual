"""Unlock the MMWGH Manual private data file back into private/ (images as *.jpg + people.json),
so build_private.py can rebuild it after edits.
usage: python3 tools/unpack_private.py "<locked.json>" "<passphrase>" [outdir=private]"""
import base64, json, os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
src, pw = sys.argv[1], sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else 'private'
p = json.load(open(src)); e = p['enc']; d = base64.b64decode
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=d(e['salt']), iterations=e['iter']).derive(pw.encode())
c = json.loads(AESGCM(key).decrypt(d(e['iv']), d(p['data']), None))
os.makedirs(out, exist_ok=True)
EXT = {'jpeg': '.jpg', 'png': '.png', 'webp': '.webp'}
for k, v in c['images'].items(): open(os.path.join(out, k + EXT[v[11:v.index(';')]]), 'wb').write(d(v.split(',', 1)[1]))
json.dump(c['people'], open(os.path.join(out, 'people.json'), 'w'))
print(len(c['images']), 'images', len(c['people']), 'people ->', out)
for k in ('calendar', 'assign'):
    if k in c: json.dump(c[k], open(os.path.join(out, k + '.json'), 'w'), ensure_ascii=False, indent=1)
