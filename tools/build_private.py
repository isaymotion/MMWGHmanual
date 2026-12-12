"""Build the LOCKED MMWGH Manual private data file.
usage: build_private.py <out.json> <passphrase> [privatedir=private]
Content: <privatedir>/*.jpg|*.png|*.webp (images by file stem) + /home/claude/private/people.json."""
import base64, json, os, sys, datetime, secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
out, passphrase = sys.argv[1], sys.argv[2]; D = sys.argv[3] if len(sys.argv) > 3 else 'private'
MIME = {'.jpg': 'jpeg', '.png': 'png', '.webp': 'webp'}
imgs = {os.path.splitext(f)[0]: 'data:image/' + MIME[os.path.splitext(f)[1]] + ';base64,' + base64.b64encode(open(os.path.join(D, f), 'rb').read()).decode()
        for f in sorted(os.listdir(D)) if os.path.splitext(f)[1] in MIME}
pp = os.path.join(D, 'people.json'); people = json.load(open(pp)) if os.path.exists(pp) else {}
extra = {}
for k in ('calendar', 'assign'):   # v1.15.0: optional calendar.json (events) and assign.json (supervisors and mentors)
    f = os.path.join(D, k + '.json')
    if os.path.exists(f): extra[k] = json.load(open(f))
plain = json.dumps(dict({"images": imgs, "people": people}, **extra), separators=(',', ':')).encode()
ITER = 600000; salt = secrets.token_bytes(16); iv = secrets.token_bytes(12)
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(passphrase.encode())
ct = AESGCM(key).encrypt(iv, plain, None)
b = lambda x: base64.b64encode(x).decode()
pack = {"kind": "mmwgh-manual-private", "format": 2, "pack": "mmwgh-ppmh-2026",
        "title": "MMWGH PPMH-RTP Manual 2026 — private data", "issued": datetime.date.today().isoformat(),
        "note": "Locked file for program members only. Open it in the MMWGH Residency Manual app (Private data) with the passphrase.",
        "enc": {"alg": "AES-GCM", "kdf": "PBKDF2-SHA256", "iter": ITER, "salt": b(salt), "iv": b(iv)}, "data": b(ct)}
json.dump(pack, open(out, 'w'), separators=(',', ':'))
print(out, os.path.getsize(out) // 1024, 'KB', len(imgs), 'images', len(people), 'people')
