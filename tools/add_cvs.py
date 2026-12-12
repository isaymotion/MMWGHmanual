"""Pass 8: add faculty CV pages (Appendix I) to an unpacked private folder.
usage: add_cvs.py <cvwebp dir> <cvmap.json> <privatedir>
Copies cv-*.webp into privatedir and sets people[fac-id].cv = [keys] in privatedir/people.json."""
import json, os, shutil, sys
src, mp, D = sys.argv[1:4]
cv = json.load(open(mp)); pp = os.path.join(D, 'people.json'); people = json.load(open(pp))
for f in os.listdir(src):
    if f.startswith('cv-') and f.endswith('.webp'): shutil.copy(os.path.join(src, f), D)
for fid, v in cv.items():
    people.setdefault(fid, {})['cv'] = v['cv']
json.dump(people, open(pp, 'w'), ensure_ascii=False, indent=1)
print(len(cv), 'faculty,', sum(len(v['cv']) for v in cv.values()), 'CV pages')
