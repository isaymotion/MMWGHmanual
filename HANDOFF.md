# HANDOFF — MMWGH Residency Manual app (isaymotion/MMWGHmanual)

_Last updated: 2026-12-12, after v1.15.2 (and KaplanStudy v90.5.0). Manual content complete (passes 1–8). Study tools passes 9–14 done + private calendar/mentors (v1.15.0); **next: Pass 16 "What changed" view + final check, and owner's answer on Kaplan Quiz Bee prep.**_

## 1. Project and audience
- A GitHub Pages web app (PWA) of the official **MMWGH PPMH-RTP Manual 2026** (Psychiatry and Public Mental Health Residency Training Program, Mariveles Mental Wellness and General Hospital). Readers: residents, consultants and staff of the program, mostly on phones.
- Owner: Dr. Ma. Isabella P. Navarro (GitHub **isaymotion**).
- Repo: `isaymotion/MMWGHmanual` (git remote shows lowercase `mmwghmanual`). Branch **main** = the site. Branch **dev-tools** = these tools and this doc (never published).
- **Push access:** a new session must first attach the repo with the `add_repo` tool (owner `isaymotion`, repo `MMWGHmanual`, access `push`). Without that, `git push` fails with "403 … not in this session's authorized repository set".
- Live URL: https://isaymotion.github.io/MMWGHmanual/ (GitHub Pages must be switched on by the owner under Settings → Pages → main / root; the session was blocked from doing it).
- Installed name **"MMWGH Manual"**; icon = MMWGH seal on white.

## 2. Fixed rules
- Built with the skills **isaymotion-app-design** + **isaymotion-study-app** (load both). Hue **teal 185**, storage prefix `mrm:v1:`, cache prefix `mmwghmanual-`. Attribution line exactly: `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com` (only the month changes).
- Every publish: bump the version in **3 places** that must agree: `data/app-meta.js` (version), `sw.js` (`PREFIX + 'x.y.z'`), and a new top entry in `data/changelog.js`. Add any new files to `sw.js` CORE and as `<script>` tags in `index.html`. Before pushing, run `check_design.py --browser` and `check_sw.py`; both must PASS.
- Manual wording is kept exactly as printed (official document). **Exception: the owner wants obvious spelling slips corrected.** Fix plain typos. Report anything ambiguous (names, numbers, totals) instead of changing it.
- **Privacy rule (owner's request):** photos of people, ages, schools/internships, faculty bios, **CVs** and **signed agreement pages** are NEVER in the public repo. They go in the **private data file**, which is AES-GCM encrypted (PBKDF2-SHA256, 600k iterations) with a passphrase. The owner distributes the file and the passphrase separately. The passphrase is NOT written anywhere in the repo or this doc; ask the owner for it. Names and positions are public.
- Owner preference: use subagents (Sonnet) for mechanical conversion/transcription; keep design, decisions and final review yourself. Push straight to the repo after QA (she asked for that).
- Roster is **updated to January 2027** (not as printed):
  - Chief Resident: Andrei Jose M. Bargas.
  - 3rd years: Teves, Triunfante, De Leon, Abaya, Gigante, Fajutar, Lagrimas.
  - 2nd years: Jimenez, Cajumban, J. Reyes.
  - 1st years: David, Manuel, Navarro, Ocampo, Suson.
  - Graduates (2026): Balilla, Densing, Capili, Preclaro.
  - Alvin A. Dantes is deliberately left out.
  - Sections 4 and 12 carry an "Updated January 2027" callout.

## 3. Architecture and data formats
```
index.html  css/app.css  js/app.js  sw.js  manifest.webmanifest  icons/  img/ (public figures)  img/forms/pNNN.jpg (form pages)
data/app-meta.js  data/changelog.js  data/hospital.js  data/strings.js
data/toc.js                 window.MANUAL_TOC = {sections:[{id:'s01',num:'1',title,subs:[['2.1','Title'],…]}], appendices:[{id:'a01',num:'I',title}]}
data/sections/<id>.js       window.MANUAL.<id> = { page: <printed page>, blocks: [ … ] }
```
All 22 parts have data files: s01-s04.js (holds s01–s04), s05 … s13, a01 … a09.

Block types (rendered by `renderBlock` in js/app.js; `**bold**` is allowed in text):
- `{h:'2.1', t:'Title'}` is a subsection. It also feeds the jump list; for appendices the jump list is built from `h` blocks.
- Text blocks: `{h3:'…'}`, `{p:'…'}`, `{lead:'…'}`, `{note:'…'}`, `{ul:[…]}`, `{ol:[…], start:5}`, `{callout:'…', title:'…'}`.
- `{table:{head:[…], rows:[[…]]}, cap:'…'}`.
- `{fig:'img/fig01.jpg', cap}` is a public image. `{pfig:'org1', cap}` is an image from the private file, shown as a locked card if the file isn't imported.
- `{cards:[{t,b}]}` and `{org:{title, chain:true, people:[[name, role]]}}`.
- `{people:{title, cv:true?, list:[{id:'fac-tan', name, roles:[…]}]}}`: the private file supplies `people[id] = {photo, bio, cv:[imageKeys]}` or `{photo, facts:[[label,value]]}`. With `cv:true` (used only in a01), each card gets a full-width "Curriculum vitae · N pages" panel with a print button, or a lock line if the file isn't imported.
- **New in v1.8.0:** `{ppages:['moa-trc-1',…], label:'Signed agreement', print:'Print this agreement'}` is a printable panel of private scanned pages, or a lock line linking to #/private. It is used in a06/a07 and is built by `privPages()` (`cvPanel()` wraps it).
- `{pages:[210,211]}` shows an "Original form" panel with img/forms/p210.jpg… and a **Print this form** button.
- Printing (all panels): the click handler marks the ancestors with `.print-path`, and print CSS sets every other element to `display:none`, so the printout has exactly one sheet per page (v1.8.0 fixed the trailing blank pages).

Private data file (`MMWGH Manual private data (locked).json`):
- Envelope: `{kind:'mmwgh-manual-private', format:2, pack:'mmwgh-ppmh-2026', title, issued, enc:{alg:'AES-GCM', kdf:'PBKDF2-SHA256', iter, salt, iv}, data}`.
- Decrypted data: `{images:{key: dataURL}, people:{id:{…}}}`.
- Current content (v1.8.0, ~8.8 MB, 68 images):
  - images fig08–fig11, org1–org3 (JPEG);
  - **cv-<fac>-<n>** (48 WebP CV pages; map in tools/cvmap.json);
  - **moa-trc-1..3, moa-aufmc-1..3, moa-bghmc-1..5, att-lab-1, att-ecg-1** (WebP);
  - people fac-* (15 faculty: photo + bio + cv list) and res-* (15 residents: photo + facts).
- The app stores it in IndexedDB `mmwghmanual-private` (not in backups). build_private/unpack_private handle .jpg, .png and .webp.

## 3b. Study tools (owner approved all 7 ideas on 2026-12-12; #4 answers + #5 quiz to be comprehensive over several passes, and in the bottom bar)
- **Tab bar (phones):** Home · Answers · Quiz · Saved · Menu (5 columns). What's new and About moved into the Menu drawer; the What's new badge sits on the Menu tab. NAV group Start also lists Quick answers / Quiz / Saved.
- **Quick answers** `#/answers`, `#/answers/<secId>` (filter), `#/answers/<qa-id>` (opens + scrolls). In-page filter box, section chips, grouped by section → topic, each answer has "Read X in the manual" + bookmark. Answers are added to the main search (kind "Quick answer"). Answer text: `**bold**`; ` • ` with ≥3 parts renders as a list.
- **Quiz** `#/quiz` (stats, sets, by-section mastery, recent results, reset), `#/quiz/<set>` where set = quick | basics (level 1) | new | missed | <secId>. Run state in memory (RUN); options shuffled; feedback with `why` + manual link; end screen with retry-missed. Storage: `quiz` {qid:{n,ok,last,t}}, `quizRuns` (last 30).
- **Saved** `#/saved`: bookmarks (`marks` [{href,title,kind,t}]) for sections, subsections (button injected into each `h2.sec-h` by AFTER.s), quick answers; notes (`notes` {secId:{text,t}}) from the "My notes" box at the end of every section (`#/s/<id>/note` jumps to it). All in `mrm:v1:` → included in backups.
- Each section page ends with "N quick answers" + "Quiz this section" buttons when content exists.
- **Data files:** `data/answers-N.js` push onto `window.MANUAL_QA` [{id:'qa-s07-01', sec, sub, topic, q, a, tags}], `data/quiz-N.js` push onto `window.MANUAL_QUIZ` [{id:'qz-s07-01', sec, sub, level 1–3, q, options[4], answer, why}]. Add each new file to index.html (after a09.js, before js/app.js) and sw.js CORE.
- **Tools:** `tools/mkcontent.py N "label"` (validates + writes data/answers-N.js, quiz-N.js + registers them), `tools/release.py x.y.z "title" items.json` (bumps app-meta + sw + changelog), `tools/qa9.py` (answers/quiz/saved), `tools/qa13.py` (tracker).
- **Content recipe:** dump the sections' blocks to `/home/claude/content/batchN_src.json` (node, see Pass 9), give a Sonnet subagent `prompts/qa-quiz-writing.md` + batch name + targets; it writes `batchN_qa.json` / `batchN_quiz.json`. Review every item yourself (print q ⇒ answer), check 4 options/answer index/unique ids, convert to JS (python json.dumps per item), run `tools/qa9.py`. Raw batches are kept in dev-tools `content/`.

| Pass | Study-tool work | State |
|---|---|---|
| 9 | Tab bar, bookmarks + notes, Answers + Quiz engines, content §1–5 (42 answers, 44 questions) | ✔ v1.9.0 |
| 10 | Answers + Quiz: §6 Curriculum, §7 Academic Policies (93 / 88) | ✔ v1.10.0 |
| 11 | Answers + Quiz: §8–11 (88 / 82) | ✔ v1.11.0 |
| 12 | Answers + Quiz: §13 + App. III, IV, IX (48 / 47) and App. II syllabi (75 / 63). Totals **346 answers, 324 questions** (96 level-1). Orientation basics = 20 random level-1; by-section rounds capped at 25 | ✔ v1.12.0 |
| 13 | "My residency" `#/track` (data/tracker.js: years → groups → items {id,t,src}; everyYear items get `y<N>-` prefix; ticks in `track`, year in `trackYear`) + research tracker `#/track/research` (`research` [{id,title,kind,area,adviser,stage,due,notes}]); Home tile with % | ✔ v1.13.0 |
| 14 | Fill-in forms `#/forms`, `#/forms/<a03-N|a05-N>`: generic engine over the transcribed form blocks (`____`→input, `[ ]`/`( )`→checkbox, rating columns O/A/P/E/N/NA, 4…1, 5…1 or descriptor columns → radios; weighted tables with Weight + "RATING (1-5)"/"Marks (B)" + "Rating*%"/"Actual Marks" compute W×R÷5 and total, ALL-CAPS / "1A:" / "Total" rows are group rows; option tables show an average). Drafts `forms` {key:{v,rows,t}}; print via body.printing-fill. "Fill in this form" buttons on a03/a05. Also: phone top bar one row (short title "MMWGH Manual", seal hidden ≤420px, px font sizes so Aa doesn't grow it), bottom bar = Home · Answers · Quiz · Saved · **My residency** (drawer via ☰, which carries the What's new badge) | ✔ v1.14.0 |
| 15 | **Private** calendar + supervisors/mentors (owner request 2026-12-12): private file `data.calendar` {title, source, events:[{date, end?, kind gr|event|exam, title, who?}]} and `data.assign` {title, rows:[{res, year, sup1, sup2, mentor}]} (source files private/calendar.json, private/assign.json; build/unpack handle them). Views: My residency tabs Checklist · Research · Calendar (`#/track/calendar[/past]`) · Mentors (`#/track/mentors`); "I am" picker (`me`) highlights own GR + own supervisors; .ics download per event / all upcoming. Locked card when not imported. | ✔ v1.15.0 |
| 15.1–15.2 | Calendar: TBA events (`tba:true`, date = 1st of month; no countdown/.ics); Cajumban GR → May 27; Teves/Triunfante May entries (day TBA). My residency: "Annual Kaplan Quiz Bee (June)" every-year item + card linking to KaplanStudy `#/bee`. **Never put resident names/schedule in the public changelog** (auto mode blocked a push for that). | ✔ v1.15.2 |
| 16 | #7 "What changed" view (roster/manual updates diff) + final whole-app check | **next** |

## 4. Per-unit recipe (if any part is ever redone)
1. **Extract the pages.**
   - Text pages: `pdftotext -layout`.
   - Scanned pages: render with `pdftoppm -r 220` and OCR with `tesseract --psm 4`, then proofread against the image.
   - **PDF page = printed page + 1.**
2. **Delegate conversion** to Sonnet subagents in parallel (≤ ~14 pages each), using `prompts/syllabi-transcription.md` or `prompts/forms-transcription.md` as the template. They output JSON block arrays; merge them yourself, renumber `h`, fix typos, and convert `\n` in cells to ` • `. Spot-check at least one table against the page image yourself.
3. **Write** `data/sections/<id>.js` in the shape above, then run `node --check` on it.
4. **Register:**
   - a `<script>` tag in index.html (before js/app.js);
   - an entry in `sw.js` CORE;
   - the version bump (3 places);
   - a changelog entry;
   - the README build-status line.
5. **Personal data** goes to the `private/` folder: images as `<key>.jpg|.webp`, plus `people.json`. Then rebuild the locked file (commands below) and send it to the owner with SendUserFile.
6. **QA, commit, push.** The work is done directly in the repo clone.

## 5. Commands
```bash
# 0. attach the repo first: add_repo(owner='isaymotion', repo='MMWGHmanual', access='push'), then register_repo_root
git clone https://github.com/isaymotion/mmwghmanual /home/claude/mmwghmanual
git -C /home/claude/mmwghmanual fetch origin dev-tools && git -C /home/claude/mmwghmanual worktree add /home/claude/devtools dev-tools
cp -r /home/claude/devtools/tools /home/claude/tools
pip install --break-system-packages cryptography cairosvg pdfplumber   # cairosvg was missing in the Pass 8 sandbox
# skill scripts: load the isaymotion-app-design skill (Skill tool) first; its scripts are under its base directory, e.g.
S=$(dirname $(find /root/.claude/skills -path '*isaymotion-app-design/scripts/check_design.py' | head -1))
python3 $S/check_design.py /home/claude/mmwghmanual --browser   # expect "PASS — design contract met" (then rm -rf _qa)
python3 $S/check_sw.py /home/claude/mmwghmanual                 # expect "PASS"
# functional tests
python3 /home/claude/tools/qa8.py /home/claude/mmwghmanual "<locked.json>" "<passphrase>"  # all 22 parts, locked/unlocked a01/a06/a07, CV print, search, dark mode
python3 /home/claude/tools/qa3.py /home/claude/mmwghmanual "<locked.json>" "<passphrase>"  # wrong pass rejected, right pass imports, 15 photos
python3 /home/claude/tools/qa5.py /home/claude/mmwghmanual                                  # form panel + print trigger
python3 /home/claude/tools/qa4.py /home/claude/mmwghmanual                                  # edit the routes inside first
# private data round trip (the owner attaches the locked file; it may arrive renamed *.txt — it is still the JSON)
python3 /home/claude/tools/unpack_private.py "<locked.json>" "<passphrase>" /home/claude/private
python3 /home/claude/tools/add_cvs.py /home/claude/cvwebp /home/claude/tools/cvmap.json /home/claude/private   # only if CVs must be re-added (mkcv.py → mkcv2.py make cvwebp/)
python3 /home/claude/tools/build_private.py "/home/claude/out/MMWGH Manual private data (locked).json" "<passphrase>" /home/claude/private
# publish
cd /home/claude/mmwghmanual && git add -A && git commit -m "vX.Y.Z: …" && git -c push.negotiate=true push origin main
```
Fonts from fonts.googleapis.com are blocked in the sandbox, so the resulting console error and proxy notice in tests are expected.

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
| 8 | Appendices I (CVs, private), IV (research), VI (MOA/MOU), VII (attestations) + final check | ✔ **v1.8.0** (commit fc54037) |

Pass 8 final check results:
- All 22 parts have data, and none shows a placeholder.
- Both design checks pass (phone/tablet/desktop, light and dark).
- The service-worker check passes, CORE covers every script, and no listed files are missing.
- Search spot checks all hit: Katatagan, Lagunilla, Lithium, Bataan General, Kelemen, electroencephalography, shackling.
- The private import (wrong pass rejected, right pass accepted) and form/CV/agreement printing are verified (PDF page counts = image counts).

## 7. Next steps / open items
- **Owner decision pending:** should the signed MOA/attestation page images (Appendices VI–VII) be public? They are currently **private** (in the locked file), with public summaries and full attestation text. If she says public: copy the WebP pages to `img/forms/`, switch the `ppages` blocks to `pages`, and add the images to the repo (sw CORE optional).
- Owner must re-distribute the **new locked file (v1.8.0, 2026-12-12)** to program members; the old file lacks CVs and agreements.
- GitHub Pages still needs switching on by the owner, if she hasn't already.
- Possible future work: a new version of the manual, roster changes each January, and owner feature requests.

## 8. Pitfalls learned
- `gh api` to enable GitHub Pages was **blocked** by auto mode, so leave it to the owner.
- `git push` returns 403 until the repo is attached with `add_repo` (access: push) in the session.
- Skill scripts are not on disk until the skill is loaded with the Skill tool.
- `rsync` is not installed.
- Playwright:
  - Full-page screenshots can show data-URL images blank, so take viewport screenshots after scrolling.
  - To test printing, stub `window.print`, click the button, then `page.pdf()` while the `printing-form` state is still on.
- Re-rendering a view wipes status text, so set status messages after `route()`.
- Subagents sometimes skip proofreading some pages against the images (OCR only). They say so; re-check those pages yourself.
- The printed manual has numbering slips (e.g. 13.3 twice; 7.71). Follow the TOC numbering and tell the owner.
- CV scans: WebP q50 at 1000 px is ~65 KB/page, versus ~110 KB as JPEG. The app accepts `data:image/webp`.
- **Owner-facing open questions** (as printed, not changed):
  - Name and title mismatches: Cruzada D./L., Galicia Y./U., Rabadon MO IV vs MS III, Sagabaen "Jr." (Appendix IV says "Jerry B. Sagabaen Jr."; his CV has no "Jr."), Yu Chua/Yu-Chua.
  - The graduate roster (Section 11) is kept public; the owner has not answered yet.
  - Appendix IX total mismatches are kept as printed.
  - Appendix IV, Triunfante's agenda area "Psychiatric Epidemiology and Disease Profiling" is not one of the five listed priority areas.
  - Appendix IV, Abaya's project lists no adviser.
  - Appendix VI: the TRC and BGHMC agreements have blank start dates, so only the stamp dates are shown.
  - From the 2027 GR/supervision photos (Dec 12): Cajumban's GR "May 26, 2027" is a Wednesday (all others Thursdays); GR sheet says "Jessica" Ocampo, list says "Jessika" (roster spelling used); "1st Quarter SMR" had no visible date and the "Dr. Teves May-… / Dr. Triunfante May-…" cells were cut off — not added, asked owner. Dr. Balilla appears as supervisor/mentor (2026 graduate).
  - Found while writing passes 10–12 (kept as printed): Addiction rotation 3 months (9.1/9.2) vs "two-month rotation" at TRC (9.5.1); Forensic 2nd year only (9.1) vs "2nd and 3rd Year" (9.2.7); Toxicology rotation mapped to YL3 (6.4.2) but course is YL2 and not in 6.5 rotation lists; Journal Club quarterly (8.3.4); mentoring "one session per quarter" (8.5.3) vs "Regularly" (Table 11.1); probation "after two rating periods" vs "past three ratings" (7.2.1); nothing stated for a cumulative grade below 70; table 6.3.2 cites "PLO 11" (only 10 PLOs); program name spelled PPMH-RTP / PPMHRTP / PPHMRTP / PTRP; Oral exam domain "4C" vs "4D" (App. III); Grand Rounds Attitude weight 20 vs items summing to 16; App. IX outpatient totals 14,209 vs 14,184 (2024) and 19,236 vs 19,240 (2025); 10.2.3 cites the AI policy as "Section 7.4" (it is 7.6).
  - Found while writing Pass 9 questions (kept as printed; Q&A uses each section's own wording): Lindain "Head, Out Patient Psychiatry" (§4) vs "Unit Head, Outpatient Department" (§5); §2 says 2025 faculty were 7 full-time + 1 part-time + 2 visiting psychiatrists vs 8 + 2 in the §4/§5 rosters; Lazareto de Mariveles "1850s" (§2 text) vs "established in 1882" (Figure 1 caption); Cruz is First Year Coordinator in §5 but not shown as such in §4.

## 9. Files to re-attach in a new chat
- `MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf`: only needed if content is redone.
- `MMWGH Manual private data (locked).json` (latest, v1.8.0, sent 2026-12-12) **and the passphrase**: needed for any private-data change.

## 10. Related: Kaplan Quiz Bee prep (repo isaymotion/KaplanStudy, v90.5.0)
- New module `js/bee.js` (KS.beeModule(api) — api passes esc, fmt, store, plural, shuffle, toast, setView, main, setCleanup, chapter, allChapters, renderMissing, cards, startExam, weakData, quizLink). Route `#/bee`: hub (countdown to June 1, 4-week split default = even contiguous split by card count, editable at `#/bee/weeks` → store beeWeeks), `#/bee/plan` (weeks from beePlan.start to end of May, last 2 = review; beeDone ticks), `#/bee/rapid/<w1-4|all|chId>/<mix|mc|id>` (timed; MC = cases deck, ID = diagnosis/pharm/foundations flashcards self-marked; beeStats, beeHistory), `#/bee/team/<scope>` (pass-the-phone, beeTeam), `#/bee/weak` (weakData().byCh + beeStats, drill via startExam), `#/bee/peer` (presenter rotation from beePeople, quizLink of 10 cases per plan week, beeSess).
- Official week division of the book is NOT known yet — owner to supply; residents can set it themselves meanwhile.
- QA script: dev-tools `tools/qa_bee_kaplanstudy.py`.
