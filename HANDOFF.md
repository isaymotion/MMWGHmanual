# HANDOFF — MMWGH Residency Manual app (isaymotion/MMWGHmanual)

_Last updated: 2026-12-12, after Pass 7 (app v1.7.0)._

## 1. Project and audience
- A GitHub Pages web app (PWA) of the official **MMWGH PPMH-RTP Manual 2026** (Psychiatry and Public Mental Health Residency Training Program, Mariveles Mental Wellness and General Hospital). Readers: residents, consultants and staff of the program, mostly on phones.
- Owner: Dr. Ma. Isabella P. Navarro (GitHub **isaymotion**). The session has push access to the repo.
- Repo: `isaymotion/MMWGHmanual` (git remote shows lowercase `mmwghmanual`). Branch **main** = the site. Branch **dev-tools** = these tools and this doc (never published).
- Live URL: https://isaymotion.github.io/MMWGHmanual/ (GitHub Pages must be switched on by the owner under Settings → Pages → main / root; the session was blocked from doing it).
- Installed name **"MMWGH Manual"**; icon = MMWGH seal on white.

## 2. Fixed rules
- Built with the skills **isaymotion-app-design** + **isaymotion-study-app** (load both). Hue **teal 185**, storage prefix `mrm:v1:`, cache prefix `mmwghmanual-`. Attribution line exactly: `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com` (only the month changes).
- Every publish: bump version in **3 places** that must agree — `data/app-meta.js` (version), `sw.js` (`PREFIX + 'x.y.z'`), new top entry in `data/changelog.js` — and add any new files to `sw.js` CORE and `<script>` tags in `index.html`. Run `check_design.py --browser` and `check_sw.py` (both must PASS) before pushing.
- Manual wording is kept exactly as printed (official document). **Exception: the owner wants obvious spelling slips corrected** (she asked for “September”, “Electroencephalography”, “neurocognitive”, “INTEGRATE”, “Journal”, “Feedback”, “Supervisor”, “EVALUATION”, “GRAND ROUNDS” fixes). Fix plain typos; report anything ambiguous (names, numbers, totals) instead of changing it.
- **Privacy rule (owner’s request):** photos of people, ages, schools/internships, faculty bios and CVs are NEVER in the public repo. They go in the **private data file**, which is AES-GCM encrypted (PBKDF2-SHA256, 600k iterations) with a passphrase. The owner distributes the file and passphrase separately. The passphrase is NOT written anywhere in the repo or this doc — ask the owner for it. Names and positions are public.
- Owner preference: use subagents (Sonnet) for mechanical conversion/transcription; keep design, decisions and final review yourself. Push straight to the repo after QA (she asked for that).
- Roster is **updated to January 2027** (not as printed): Chief Resident Andrei Jose M. Bargas; 3rd yrs Teves, Triunfante, De Leon, Abaya, Gigante, Fajutar, Lagrimas; 2nd yrs Jimenez, Cajumban, J. Reyes; 1st yrs David, Manuel, Navarro, Ocampo, Suson; Graduates (2026) Balilla, Densing, Capili, Preclaro. Alvin A. Dantes is deliberately left out. Sections 4 and 12 carry an “Updated January 2027” callout.

## 3. Architecture and data formats
```
index.html  css/app.css  js/app.js  sw.js  manifest.webmanifest  icons/  img/ (public figures)  img/forms/pNNN.jpg (form pages)
data/app-meta.js  data/changelog.js  data/hospital.js  data/strings.js
data/toc.js                 window.MANUAL_TOC = {sections:[{id:'s01',num:'1',title,subs:[['2.1','Title'],…]}], appendices:[{id:'a01',num:'I',title}]}
data/sections/<id>.js       window.MANUAL.<id> = { page: <printed page>, blocks: [ … ] }
```
Files present: s01-s04.js (holds s01–s04), s05 … s13, a02, a03, a05, a08, a09. **Missing: a01, a04, a06, a07.** A section without data shows “Coming in a later update”.

Block types (rendered by `renderBlock` in js/app.js; `**bold**` allowed in text):
- `{h:'2.1', t:'Title'}` subsection (also feeds the jump list; for appendices the jump list is built from `h` blocks)
- `{h3:'…'}` `{p:'…'}` `{lead:'…'}` `{note:'…'}` `{ul:[…]}` `{ol:[…], start:5}` `{callout:'…', title:'…'}`
- `{table:{head:[…], rows:[[…]]}, cap:'…'}`
- `{fig:'img/fig01.jpg', cap}` public image; `{pfig:'org1', cap}` image from the private file (locked card if not imported)
- `{cards:[{t,b}]}` · `{org:{title, chain:true, people:[[name, role]]}}`
- `{people:{title, list:[{id:'fac-tan', name, roles:[…]}]}}` — private file supplies `people[id] = {photo, bio}` or `{photo, facts:[[label,value]]}`
- `{pages:[210,211]}` → “Original form” panel with img/forms/p210.jpg… and a **Print this form** button

Private data file (`MMWGH Manual private data (locked).json`): `{kind:'mmwgh-manual-private', format:2, pack:'mmwgh-ppmh-2026', title, issued, enc:{alg:'AES-GCM', kdf:'PBKDF2-SHA256', iter, salt, iv}, data}`; decrypted data = `{images:{key: dataURL}, people:{id:{…}}}`. Current content: images fig08–fig11, org1–org3; people fac-* (15 faculty: photo+bio) and res-* (15 residents: photo+facts). App stores it in IndexedDB `mmwghmanual-private` (not in backups).

## 4. Per-unit recipe (one section / appendix)
1. Extract the pages. Text pages: `pdftotext -layout`. Scanned pages: render with `pdftoppm -r 220` and OCR with `tesseract --psm 4`, then proofread against the image. **PDF page = printed page + 1.**
2. Delegate conversion to Sonnet subagents in parallel (≤ ~14 pages each), using `prompts/syllabi-transcription.md` or `prompts/forms-transcription.md` as the template (output JSON block arrays; merge yourself, renumber `h`, fix typos, convert `\n` in cells to ` • `). Spot-check at least one table against the page image yourself.
3. Write `data/sections/<id>.js` in the shape above; `node --check` it.
4. Register: `<script>` tag in index.html (before js/app.js), add to `sw.js` CORE, bump version (3 places), changelog entry, README build-status line.
5. Personal data → `private/` folder (images as `<key>.jpg`, `people.json`), then rebuild the locked file (commands below) and send it to the owner with SendUserFile.
6. QA, copy the app folder into the repo clone, commit, push.

## 5. Commands
```bash
# clone (empty dir), with app + tools
git clone https://github.com/isaymotion/mmwghmanual /home/claude/mmwghmanual
git -C /home/claude/mmwghmanual fetch origin dev-tools && git -C /home/claude/mmwghmanual worktree add /home/claude/devtools dev-tools
cp -r /home/claude/devtools/tools /home/claude/tools
pip install --break-system-packages cryptography cairosvg pdfplumber   # if missing; playwright + tesseract were preinstalled
# skill scripts
S=$(dirname $(find / -path '*isaymotion-app-design/scripts/check_design.py' 2>/dev/null | head -1))
python3 $S/check_design.py /home/claude/mmwghmanual --browser   # expect "PASS — design contract met" (then rm -rf _qa)
python3 $S/check_sw.py /home/claude/mmwghmanual                 # expect "PASS"
# functional tests (serve the folder themselves): sections / private import / print
python3 /home/claude/tools/qa4.py /home/claude/mmwghmanual       # edit the routes inside first; prints result counts + "errors []"
python3 /home/claude/tools/qa3.py /home/claude/mmwghmanual "<locked.json>" "<passphrase>"   # wrong pass rejected, right pass imports, 15 photos
python3 /home/claude/tools/qa5.py /home/claude/mmwghmanual       # form panel + print trigger
# private data round trip (needs the locked file attached by the owner + passphrase from her)
python3 /home/claude/tools/unpack_private.py "<locked.json>" "<passphrase>" /home/claude/private
python3 /home/claude/tools/build_private.py "/home/claude/out/MMWGH Manual private data (locked).json" "<passphrase>" /home/claude/private
# publish
cd /home/claude/mmwghmanual && git add -A && git commit -m "vX.Y.Z: …" && git -c push.negotiate=true push
```
Fonts from fonts.googleapis.com are blocked in the sandbox — the resulting console error in tests is expected.

## 6. Status
| Pass | Content | State |
|---|---|---|
| 1 | Shell + Sections 1–4 | ✔ |
| 2 | Sections 5–6 + passphrase lock | ✔ |
| 3 | Sections 7–8 | ✔ |
| 4 | Sections 9–11 | ✔ |
| 5 | Sections 12–13, Appendices VIII–IX, seal icon | ✔ |
| — | Roster → Jan 2027 (v1.5.0) | ✔ |
| 6 | Appendix II, 23 syllabi | ✔ |
| 7 | Appendices III (15 forms) & V (LDNA, e-IDP) | ✔ v1.7.0 |
| 8 | Appendices I, IV, VI, VII + final whole-app check | **next** |

## 7. Next steps (Pass 8) → app v1.8.0
- **Appendix I – Faculty CVs** (`a01`): PDF 109–156 (48 scanned pages), printed 108–155. **Private**: render each page (~1100 px, JPEG q≈65), store as private images `cv-<facultyid>-<n>` and add to the matching `fac-*` person e.g. `cv:['cv-tan-1',…]` (needs a small renderer change: a “Curriculum vitae” details panel in the `people` card, and/or `a01` data with `{people}` cards listing who has a CV). Public a01 page: list of faculty with “CV kept in the private data file”. Map pages→faculty by reading each CV’s name.
- **Appendix IV – Research Outputs** (`a04`): PDF 238–243, has a text layer (see `pdftotext -layout`); likely tables of research titles/authors → public.
- **Appendix VI – MOA/MOU** (`a06`): PDF 246–256, scanned signed agreements. Suggest public summary table (partner, document type, date/validity) + original pages via `{pages:[…]}`; ASK the owner whether signed pages should be public or private before publishing images.
- **Appendix VII – Facility Attestations** (`a07`): PDF 257–258 → same approach as VI.
- Then final check: all 22 parts present, search spot checks, dark mode screenshots, offline (sw CORE list complete), changelog, README status, send updated locked file.

## 8. Pitfalls learned
- `gh api` to enable GitHub Pages was **blocked** by auto mode — leave it to the owner.
- `rsync` is not installed; use `cp -r MMWGHmanual/. mmwghmanual/` (the work copy and the repo clone are separate folders).
- Playwright: full-page screenshots can show data-URL images blank — take viewport screenshots after scrolling.
- Re-rendering a view wipes status text; set status messages after `route()`.
- Subagents sometimes skip proofreading some pages against images (OCR only) — they say so; re-check those pages yourself.
- Printed manual has numbering slips (e.g. 13.3 twice; 7.71); follow the TOC numbering and tell the owner.
- Known owner-facing open questions: name/title mismatches (Cruzada D./L., Galicia Y./U., Rabadon MO IV vs MS III, Sagabaen “Jr.”, Yu Chua/Yu-Chua); graduate roster (Section 11) kept public — owner not yet answered; Appendix IX total mismatches kept as printed.

## 9. Files to re-attach in the new chat
- `MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf` — needed for Pass 8 (appendix pages).
- `MMWGH Manual private data (locked).json` (latest, sent 2026-12-12) **and the passphrase** — needed to add CVs to the private file.
