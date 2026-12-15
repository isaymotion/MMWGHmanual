# HANDOFF — MMWGH Residency Manual app (isaymotion/MMWGHmanual)

_Last updated 2026-12-15 · app **v1.17.0** · related: KaplanStudy **v90.6.0**, DutySched **v1.3.0**. Passes 1–16 and colour themes are done; **next: Pass 17 — Residency Portfolio** (§7)._

## 1. Project and audience
- A GitHub Pages PWA of the official **MMWGH PPMH-RTP Manual 2026**.
  - Audience: residents, consultants and staff, mostly on phones.
  - Owner: Dr. Ma. Isabella P. Navarro (GitHub **isaymotion**).
- Repo `isaymotion/MMWGHmanual` (the remote shows lowercase `mmwghmanual`).
  - **main** = the site.
  - **dev-tools** = tools, prompts, raw Q&A batches and this doc. Never published.
- Live at https://isaymotion.github.io/MMWGHmanual/. The owner turns Pages on herself.
- **Before any push:** call the `add_repo` tool (owner isaymotion, repo MMWGHmanual, access push), then `register_repo_root`. Without this, push returns 403.

## 2. Fixed rules
- **Skills and identity:**
  - Load the skills **isaymotion-app-design** and **isaymotion-study-app**.
  - Hue teal 185. Storage prefix `mrm:v1:`. Cache prefix `mmwghmanual-`.
  - Attribution, exactly: `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com` (only the month changes).
- **Every publish:**
  - Bump the version in `data/app-meta.js`, in the `sw.js` PREFIX version and in a new top `data/changelog.js` entry. `tools/release.py` does all three.
  - Add new files to `sw.js` CORE and as `<script>` tags in index.html.
  - `check_design.py --browser` and `check_sw.py` must both PASS.
- **Manual text:** keep the wording as printed, but **fix obvious spelling slips**. Report ambiguities (names, numbers, totals) to the owner instead of changing them.
- **Privacy:**
  - These go ONLY in the encrypted private file (AES-GCM, PBKDF2-SHA256, 600k iterations):
    - photos, ages and schooling;
    - faculty CVs and signed MOA pages;
    - the **calendar / Grand Rounds schedule**;
    - the **supervisor/mentor list**.
  - Names and positions in the manual itself are public.
  - **Never put resident names or schedule details in the public changelog or code.** Auto mode once blocked a push for this.
  - The passphrase is never written anywhere; ask the owner for it. Keep the passphrase and `git push` in separate commands.
- **Owner preferences:**
  - Use Sonnet subagents for mechanical transcription and Q&A drafting, and review everything yourself.
  - Push straight to main after QA.
  - Her hospital says "first/second/third years", never "PGY".
- **Roster** is updated to January 2027: Chief Resident Bargas; graduates Balilla, Densing, Capili, Preclaro. Alvin A. Dantes is deliberately left out.

## 3. Architecture and data formats
```
index.html css/app.css js/app.js sw.js manifest.webmanifest icons/ img/ img/forms/pNNN.jpg
data/app-meta.js changelog.js hospital.js strings.js toc.js tracker.js
data/sections/<id>.js  window.MANUAL.<id> = {page, blocks:[…]}  (s01-s04.js holds s01–s04; s05…s13; a01…a09 — all 22 present)
data/changes.js        window.MANUAL_CHANGES = {asOf, intro, updated:[{where,href?,text}], fixed:[…], asPrinted:[…]}  → #/changes page
data/answers-1..5.js   (window.MANUAL_QA).push({id:'qa-s07-01',sec:'s07',sub:'7.2',topic:'Promotion',q,a,tags})   346 in total
data/quiz-1..5.js      (window.MANUAL_QUIZ).push({id:'qz-s07-01',sec,sub,level:1-3,q,options[4],answer:0-3,why})  324 in total
```

**Block types**
- Text: `{h:'2.1',t}` `{h3}` `{p}` `{lead}` `{note}` `{ul}` `{ol,start}` `{callout,title}`
- Tables and images: `{table:{head,rows},cap}` `{fig}` `{pfig:'privKey'}`
- People and structure: `{cards}` `{org}` `{people:{title,cv?:true,list:[{id:'fac-tan',name,roles}]}}`
- Form pages: `{pages:[210]}` = public form images; `{ppages:['moa-trc-1'],label,print}` = private page images.

**Private file** (`MMWGH Manual private data (locked).json`)
- Envelope: `{kind:'mmwgh-manual-private',format:2,pack:'mmwgh-ppmh-2026',enc:{…},data}`.
- Decrypted data: `{images, people, calendar:{events:[{date,end?,kind:'gr|event|exam',title,who?,tba?}]}, assign:{rows:[{res,year,sup1,sup2,mentor}]}}`.
- 68 images: fig08–11, org1–3, 48 CV pages `cv-<fac>-<n>` (WebP), plus moa-* and att-*.
- People: 15 `fac-*` (each with `cv:[keys]`) and 15 `res-*`.
- Source folder `/home/claude/private/`: `<key>.jpg` or `.webp` images, `people.json`, `calendar.json`, `assign.json`.

**Routes**
- `#/s/<id>[/<sub>|/note]` sections and notes.
- `#/answers[/sec|/qa-id]` Quick answers.
- `#/quiz[/quick|basics|new|missed|<sec>]` Quiz.
- `#/saved` bookmarks (`marks`) and notes (`notes`).
- `#/track` My residency. Tabs:
  - Checklist (`track`, `trackYear`).
  - Research (`research`).
  - Calendar (`/calendar[/past]`): private, with the "I am" picker stored as `me`.
  - Mentors (`/mentors`): private.
- `#/forms[/a03-N|a05-N]` fill-in forms; drafts are stored in `forms`.
- `#/private` imports the private file.

**Navigation**
- Phone tab bar: Home · Answers · Quiz · Saved · My residency.
- The ☰ button opens the drawer and carries the What's new badge.
- Phone top bar:
  - one row of buttons, with search below;
  - px sizes, so the Aa setting doesn't grow it;
  - the title shortens to "MMWGH Manual";
  - the seal is hidden at ≤420px.

**Forms engine** (`formList` / `fillTable` in app.js)
- `____` becomes a text input. `[ ]` and `( )` become checkboxes.
- Rating columns become radio buttons, stacked on phones. Detected columns: O/A/P/E/N/NA, 4…1, 5…1, or descriptor text.
- Weighted tables (Weight + "RATING (1-5)" or "Marks (B)" + "Rating*%" or "Actual Marks") compute Weight × Rating ÷ 5 and a total.
- ALL-CAPS rows, "1A:" rows and "Total" rows are treated as group headings.

## 4. Recipes
- **Section content:**
  1. Extract the pages: `pdftotext -layout` for text pages, `pdftoppm -r 220` plus tesseract for scans. **PDF page = printed page + 1.**
  2. A Sonnet subagent transcribes, using `prompts/*-transcription.md`.
  3. Write `data/sections/<id>.js` and check it with `node --check`.
  4. Register the file, then release.
- **Q&A and quiz batch:**
  1. Dump the source blocks to `content/batchN_src.json` with node.
  2. A Sonnet subagent writes the items with `prompts/qa-quiz-writing.md`.
  3. Review every question ⇒ answer yourself.
  4. Run `tools/mkcontent.py N "label"`, which validates, writes the JS and registers it.
  5. Run `qa9.py`, then release.
- **Private data:**
  1. `unpack_private.py` into `/home/claude/private`.
  2. Edit the files there.
  3. `build_private.py` into `/home/claude/out/`.
  4. Run `qa8` and `qa15`.
  5. Send the file to the owner with SendUserFile and ask her to re-import it.

## 5. Commands
```bash
git clone https://github.com/isaymotion/mmwghmanual /home/claude/mmwghmanual
git -C /home/claude/mmwghmanual fetch origin dev-tools && git -C /home/claude/mmwghmanual worktree add /home/claude/devtools dev-tools
cp -r /home/claude/devtools/tools /home/claude/tools; mkdir -p /home/claude/content && cp /home/claude/devtools/content/* /home/claude/content/
pip install --break-system-packages cryptography cairosvg pdfplumber
# load the isaymotion-app-design skill (Skill tool) first, then:
S=$(dirname $(find /root/.claude/skills -path '*isaymotion-app-design/scripts/check_design.py' | head -1)); echo "S=$S" > /home/claude/env.sh
python3 $S/check_design.py /home/claude/mmwghmanual --browser   # "PASS — design contract met"; then rm -rf mmwghmanual/_qa
python3 $S/check_sw.py /home/claude/mmwghmanual                 # "PASS"
cd /home/claude
python3 tools/qa9.py  mmwghmanual    # answers/quiz/saved          → errors []
python3 tools/qa13.py mmwghmanual    # tracker                     → errors []
python3 tools/qa14.py mmwghmanual    # forms + top bar + tab bar   → GR total 76.8, oral 25 ×4, errors []
python3 tools/qa8.py  mmwghmanual "<locked.json>" "<pass>"   # 22 parts, CV/MOA private panels, print
python3 tools/qa15.py mmwghmanual "<locked.json>" "<pass>"   # calendar 19 events (2 TBA), ics 17, mentors 15
python3 tools/unpack_private.py "<locked.json>" "<pass>" /home/claude/private
python3 tools/build_private.py "/home/claude/out/MMWGH Manual private data (locked).json" "<pass>" /home/claude/private
python3 tools/release.py 1.18.0 "Title" items.json            # items: [{type,text,href?}]
cd mmwghmanual && git add -A && git commit -m "vX.Y.Z: …" && git -c push.negotiate=true push origin main
```
Google Fonts are blocked in the sandbox, so the font console and proxy messages in tests are expected.

## 6. Status
| Pass | Content | Version |
|---|---|---|
| 1–8 | Whole manual: 13 sections + Appendices I–IX (CVs and signed pages private) | 1.8.0 |
| 9 | Tab bar, bookmarks + notes, Answers/Quiz engines, §1–5 Q&A | 1.9.0 |
| 10–12 | Q&A + quiz for §6–7, §8–11, §13, App. II/III/IV/IX (346 answers / 324 questions) | 1.10–1.12 |
| 13 | My residency checklist + research tracker | 1.13.0 |
| 14 | 17 fill-in forms, compact phone top bar, My residency tab | 1.14.0 |
| 15 | Private calendar (2027 Grand Rounds, graduation 4/22, oral exam 9/20–24) + supervisors/mentors; TBA events; Kaplan Quiz Bee item and link | 1.15.0–1.15.2 |
| 16 | "What changed" page `#/changes` (linked from What's new, About, menu, search); form pages + favicons added to `sw.js` CORE; Quiz "Review missed" empty state; README status; all 42 routes checked light/dark | 1.16.0 |
| — | Colour themes: shared `js/skins.js` (12 skins) in the Aa panel and About › Settings; stored as `mrm:v1:skin`; same file rolled out to all shared-shell apps on 2026-12-15 | 1.17.0 |

**KaplanStudy** (repo isaymotion/KaplanStudy; attach it with add_repo)
- v90.5.0 added `js/bee.js`: `KS.beeModule(api)`, route `#/bee`.
- The hub shows the four June weeks: a default even split, editable at `#/bee/weeks` (stored in `beeWeeks`).
- Pages: `/plan`, `/rapid/<w1-4|all|chId>/<mix|mc|id>`, `/team/<scope>`, `/weak`, `/peer`.
- QA script: `tools/qa_bee_kaplanstudy.py` (edit the root path first).

## 7. Next steps
### Pass 17 (next update) — Residency Portfolio → v1.18.0
One place for everything a resident shows at an evaluation. A new **Portfolio** tab in My residency (`#/track/portfolio[/cases|hours|articles|summary]`), beside Checklist, Research, Calendar and Mentors. It combines three tools:
1. **Case log.** Fields: `{id, date, post, year, setting:'ward|ER|OPU|consult', ageGroup, sex, dxCategory, role:'primary|assist|observed', supervisor, tags[], note}`.
   - Posts come from DutySched's list (copy `posts` from `isaymotion/DutySched` `data/hospital.js` into this app's `data/hospital.js`): MW, FW, GND, ACIU1, ACIU2, ER, OPU, plus "Other".
   - **De-identified only.** No names, initials, hospital numbers, birth dates or addresses. Show a warning on save when the note looks like it holds an identifier; see the case-deidentification-check skill for the patterns.
2. **Competency tracker.**
   - Supervision and psychotherapy hours: `{id, date, kind:'supervision|psychotherapy', modality, minutes, supervisor, caseId?}`.
   - Show totals per quarter and per year level, plus case counts by post × year and by diagnosis category.
   - Map entries to the manual's competency framework (§7 Resident's Competency Evaluation Form; §8 competencies; App. III forms). Use targets **only where the manual prints them**; never invent minimum numbers. List any missing targets as owner questions.
3. **Journal club appraiser** (§8.3.4: quarterly; appraisal of design, sample size, biases, statistical validity, clinical applicability).
   - Fields: `{id, citation, doi?, design, answers{}, verdict, takeHome, presentedOn?}`.
   - The question sets per study design (RCT, cohort, case-control, cross-sectional, systematic review/meta-analysis, diagnostic accuracy) are written in our own words. Don't copy CASP or other copyrighted checklists.
   - Export one appraisal as a printable page for the presentation.
4. **Summary** (`/summary`): case counts by post and year, hours totals, appraised articles. Print-ready (A4), with name, year level and date range, to bring to evaluations.
5. **Duty integration (auto-tag the post).** A case's post defaults to the resident's duty post on that date.
   - Attach `isaymotion/DutySched` with add_repo (push) for this step; it uses the same shell (storage prefix `duty:v1:`, release via `tools/skins/release_minor.py`-style bump).
   - DutySched v1.3.0 stores only `roster`, `unavail` and `hol`; it has **no saved assignment schedule yet**. First add to DutySched:
     - a saved month schedule `{month:'2027-01', rows:[{date, res, post, overnight}]}`;
     - a **"Send my duties"** export file: `{app:'dutysched', kind:'duties', format:1, res, rows}`.
   - The Portfolio then imports that file. Installed iPhone apps don't share storage even on the same github.io origin, so a file import is the reliable path. Reading `duty:v1:*` from localStorage is only a bonus when both apps run in the same browser.
   - If there is no duty for that date, the resident picks the post by hand; record the source as `postSource:'duty|manual'`.
6. **Storage, backup and privacy.**
   - Keys: `mrm:v1:pf-cases`, `pf-hours`, `pf-articles`, `pf-me` (name/year for the summary). All under the prefix, so the backup covers them.
   - Nothing goes in the public repo, the changelog or the private file.
7. **Build order:**
   1. Data and storage.
   2. Case log and its de-identification warning.
   3. Hours.
   4. Appraiser.
   5. Summary and print.
   6. DutySched export (bump DutySched to 1.4.0), then the Portfolio import.
   7. Add to search, What's new, README and `qa17.py` (add, edit, delete, totals, import, print), then run all QA and release.
8. **Ask the owner first:**
   - Does the program require minimum case counts or hours per year/post?
   - Which psychotherapy modalities count?
   - Must supervisors sign entries? (Print with a signature line.)
   - Which diagnosis categories to use (DSM-5-TR chapters?).
   - Who assigns the duty posts in DutySched? (Chief resident Doc Andrei.)

### Other pending
1. **When the owner supplies them:**
   - The Quiz Bee chapter → week split: KaplanStudy `bee.js` `weeks()`.
   - The 1st Quarter SMR date and the May Grand Rounds days: `private/calendar.json`, then rebuild and send.
2. **Open owner decisions:**
   - Make the MOA/attestation pages public?
   - Keep the §11 graduate roster public?
   - Where is "PLO 11" printed? It wasn't found in the app data, so it is left off `#/changes`.
3. **Colour themes, follow-ups:**
   - Some app-specific buttons keep the app's colour in every skin (e.g. DSM's pink CTA, Stahl's green). Map them under `:root[data-skin]` if the owner wants.
   - 13 older apps have no Aa panel and need a design refresh first: 102526, genogram, MHact, MHDOH, DOHMentalHealth, PPTpractice, RXgenerator, ScripturePaws, UptownPayment, whogoesfirst, reviewpsychinterview, MemorablePsychiatry, StahlReviewer. case-psychinterview has the tokens but no Aa button.
4. **Maintenance:** each correction gets a line in `data/changes.js` (public facts only) and a changelog item, then release.

## 8. Pitfalls learned
- **Colour themes:**
  - Never edit `js/skins.js` by hand. Palettes live in `tools/skins/palettes.py` (also in the isaymotion-app-design skill).
  - Run `check.py` (must print "fails 0") → `build.py <app>/js/skins.js` → copy the same file to every app.
  - `SKINS_JS=mmwghmanual/js/skins.js python3 tools/skins/add_to_app.py <app> [--dry]` wires a standard-shell app. `release_minor.py <app>` bumps the minor version and adds the What's new entry. `test_skins.py <app> <outdir> <prefix>` tests it.
  - Language apps (Tagalog, Aklanon, Hablemos, Japanese), LittleGarden and KansaiTrip (owner spotootie) were wired by hand: they store the skin in their settings object or own keys.
- **Route check:** `python3 tools/qa16_routes.py mmwghmanual <outdir> '<#/r1,#/r2,…>'` screenshots each route at 390×844 in light and dark and prints `errors [...]` ("missing" routes, page and console errors). Appendix ids are in `MANUAL_TOC.appendices`, not `sections`. `#/quiz/missed` now has an empty state, so only unknown keys show "not found".
- **Blocked or missing tools:**
  - `gh api` to enable Pages is blocked; leave it to the owner.
  - `rsync` is not installed.
  - The skill scripts appear only after the skill is loaded with the Skill tool.
- **Playwright:**
  - Full-page screenshots blank data-URL images, so scroll and take viewport shots instead.
  - `check()` fails on lists that re-render; use `click()`, or set the value in evaluate and fire `change`.
  - The tab bar intercepts clicks near the bottom of the screen.
- **Layout and rendering:**
  - Flex-wrap stacking needs a non-zero basis (`flex:1 1 44px`).
  - Re-rendering wipes status text, so set it after `route()`.
  - AFTER hooks run before route's scroll and focus, so use `requestAnimationFrame` for scroll and focus.
- Subagents sometimes skip proofreading against the images; spot-check tables yourself.
- **Manual inconsistencies kept as printed:** the public list is in `data/changes.js` (`asPrinted`). For the owner only, the specifics are:
  - Cruzada D./L.; Galicia Y./U.; Yu Chua/Yu-Chua; Rabadon MO IV vs MS III; Sagabaen "Jr."; Lindain's title.
  - App. IV: Triunfante's agenda area; Abaya has no adviser.

## 9. Files to re-attach
- `MMWGH Manual private data (locked).json` (latest, sent 2026-12-12, 8.8 MB) **plus the passphrase**: only for private-data changes.
- `MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf`: only if manual content is redone. Not needed for Pass 17 except to check the §7/§8 competency wording (the app text has it).
