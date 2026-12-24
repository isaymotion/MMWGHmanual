# MMWGH Residency Manual

The official Psychiatry and Public Mental Health Residency Training Program manual of Mariveles Mental Wellness and General Hospital, in your pocket. It runs entirely in the browser, works offline after the first visit, and can be installed on phones and desktops.

**Live site:** https://isaymotion.github.io/MMWGHmanual/ (after GitHub Pages is switched on; see below)

## Members' pages (names, photos, CVs)

Photos, ages, schooling, faculty CVs, signed agreements, the calendar, the mentor list and every passage that names a resident or faculty member are **not** in this repository. They are in Firebase (project "batch-tickler", under `programs/{join code}/manual` and `manualParts`) and open only after a Google sign-in by someone in **Psych Tickler's** member list. Code: `js/cloud.js`, the MEMBERS' PAGES part of `js/app.js`, `data/cloud.js`, and `firestore.rules` (one file for all the apps that share the project).

- In `data/sections/*.js`, a block with `"priv": "s12.3"` is the public stand-in; the members' version has the same key in the uploaded pack. **Never write a person's name in this repository.**
- The passages that name people come from a private file the admin keeps (`kind: mmwgh-manual-named`). Add it under **Add or replace a private data file**; it needs no passphrase. Never commit it.
- An admin sends or replaces packs on the Members' pages screen (**Send to the cloud**). Packs are cut into pieces of 900,000 characters.
- Devices keep the pages in IndexedDB (`mmwghmanual-private`) for offline use. They are erased on sign-out or when the person is removed. They are never in app backups.

## Build status (8 passes)

1. App shell + Sections 1–4 ✔
2. Sections 5–6 ✔ (+ passphrase-locked private file)
3. Sections 7–8 ✔
4. Sections 9–11 ✔
5. Sections 12–13 + Appendices VIII–IX ✔
6. Appendix II (syllabi) ✔
7. Appendices III & V (forms) ✔
8. Appendices I, IV, VI, VII + final check ✔ (v1.8.0 — all 13 sections and 9 appendices)

## Study tools (passes 9–16)

9. Tab bar, bookmarks & notes, Quick answers + Quiz engines, content for Sections 1–5 ✔ (v1.9.0)
10. Quick answers + Quiz: Sections 6–7 ✔ (v1.10.0)
11. Quick answers + Quiz: Sections 8–11 ✔ (v1.11.0)
12. Quick answers + Quiz: Section 13 + Appendices II, III, IV, IX ✔ (v1.12.0 — 346 answers, 324 questions)
13. My residency checklist + research tracker ✔ (v1.13.0)
14. Fill-in evaluation forms (Appendices III & V), compact phone top bar ✔ (v1.14.0)
15. Private calendar + supervisors and mentors, Kaplan Quiz Bee link ✔ (v1.15.0–1.15.2)
16. "What changed from the printed manual" page (`#/changes`) + final whole-app check ✔ (v1.16.0)
17. Colour themes in the Aa panel ✔ (v1.17.0)
18. Residency Portfolio in My residency (`#/track/portfolio`): case log, supervision log, journal club appraisal with NNT/NNH, presentations and mentoring, counts-only summary export ✔ (v1.18.0)

**Status (December 2026):** complete. Every section and appendix, the study tools and the private-data features are in. Later updates will keep the roster, calendar and quiz content current.

Manual content lives in `data/toc.js` (all sections) and `data/sections/*.js`; quick answers in `data/answers-1..5.js`, quiz questions in `data/quiz-1..5.js`, the My residency checklist in `data/tracker.js`, and the list of differences from the printed manual in `data/changes.js`. `img/` holds the public figures and `img/forms/` the original form pages.

## Features

- Home screen with a hero, tiles for every screen, and a What's new strip.
- Menu: docked sidebar on desktop (with a hide/show button), slide-in drawer on phones (☰), plus a bottom tab bar on phones (Home, Answers, Quiz, Saved, My residency).
- Quick answers, Quiz, Saved (bookmarks and notes), My residency (checklist, research tracker, private calendar and mentors) and fill-in forms.
- What changed: where the app differs from the printed manual (roster update, spelling fixes, items kept as printed).
- **How to Use** (menu > How to Use): short guides to each part of the app, with a guided tour on the real screens. The words and steps are in `data/howto.js`; `js/tour.js` is the shared engine and is the same file in every app.
- Search from the top bar (press `/`), with suggestions and a full results page at `#/search/<query>`.
- Back and forward buttons in the top bar, `Alt+Left` / `Alt+Right`, and scroll position restored when you go back.
- Light, dark or match-device theme, a text-size control (Aa), and an English / Tagalog language setting. All are remembered on the device and can be changed in **About > Settings**.
- An "Other apps" group at the end of the menu linking to the other isaymotion apps (opens in a new tab).
- What's new page with a "new" badge for entries you have not seen.
- Backup: export everything the app saves on this device to a file, import it elsewhere, and undo the last import.
- Accessible by default: skip link, visible focus, reduced-motion support, safe-area padding for notched phones.
- No build step. The only bundled library is the Firebase SDK, loaded only for members' pages. Progress and settings are saved in the browser on each device.

## Files to upload

Upload everything in this folder to the root of the repository, keeping the folder structure:

```
.nojekyll               (empty file; tells GitHub Pages not to run Jekyll)
README.md
index.html              App shell (top bar, sidebar menu, footer, bottom tabs)
css/app.css             Styles (light and dark themes)
js/app.js               Router, menu, views (VIEWS), navigation (NAV), search, theme, backup
data/app-meta.js        App name, version, attribution (window.APP_META), menu links (window.APP_LINKS)
                        and the commented MIGRATE_KEYS example
data/changelog.js       What's new entries (window.APP_CHANGELOG)
data/changes.js         Differences from the printed manual (window.MANUAL_CHANGES)
data/toc.js, data/sections/, data/answers-*.js, data/quiz-*.js, data/tracker.js   Manual content and study tools
img/, img/forms/        Public figures and original form pages
data/hospital.js        Hospital, program, posts and year levels (window.HOSPITAL), shared across apps
data/strings.js         Shell UI strings in English and Tagalog (window.STRINGS)
icons/                  icon-192.png, icon-512.png, icon-maskable-512.png (required),
                        favicon-32.png, favicon-64.png, apple-touch-icon.png (recommended)
manifest.webmanifest    Install metadata
sw.js                   Offline cache
```

The `icons/` folder ships empty (`.gitkeep`). Add the PNG icons before publishing; the header logo uses `icons/icon-192.png`.

## Publish on GitHub Pages

1. Create a new repository named `mmwghmanual` on GitHub and upload all files in this folder, keeping the folder structure.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://isaymotion.github.io/MMWGHmanual/`.
5. On a phone, open that link, then use **Add to Home Screen** (iPhone Safari) or **Install app** (Android Chrome).

There is no build step and no dependencies. To preview locally, run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Adding a screen

1. In `js/app.js`, inside the `APP VIEWS` section, add `VIEWS.myscreen = function (arg) { return '<div class="wrap page">...</div>'; };` (use `esc()` on any data).
2. Add one entry to the `NAV` array: `{ label: 'My screen', href: '#/myscreen', icon: 'star', group: 'Screens' }`. That adds it to the sidebar, the drawer and the home tiles.
3. Optional: add rows to `SEARCH_INDEX` (`{title, text, href, kind}`) so the screen shows up in search.
4. Add an entry to the top of `data/changelog.js` and bump the version (below).

Reusable CSS classes are in `css/app.css`: `btn`, `btn--solid`, `link-btn`, `filters`/`filter`, `seg`, `card`, `row`, `callout`, `table-wrap`, `page`/`page__head`, `crumb`, `empty`, `badge`, `meter`. The `#/example` screen shows them. Flashcards, quizzes and spaced repetition are not included; copy them from the Stahl or DSMVapp repos if a study app needs them.

## Shared data, languages and other apps

- `data/hospital.js` defines `window.HOSPITAL` (hospital name, program, province, posts, year levels, form prefix). It is shared across the apps: edit it in one place and copy the file to the others instead of hardcoding these values.
- `data/strings.js` defines `window.STRINGS = { en, tl }` for the shell's own UI text. Use `t('key')` in `js/app.js`; it falls back to English, then to the key. The Tagalog values are a draft until Dr. Navarro reviews them. Add the same key to both languages when you add shell text.
- `window.APP_LINKS` (in `data/app-meta.js`) feeds the "Other apps" menu group. The entry matching this app's own repo slug is skipped, so the same list works in every app. These links never appear in the home tiles, search or tab bar.
- `window.MIGRATE_KEYS` (optional; a commented example is in `data/app-meta.js`) is for a restyled app whose storage prefix changed: at startup each saved key under an old prefix is copied under the new prefix and the old key removed, so saved progress survives.

## Version and What's new

- The app version is a semantic version string (for example `1.0.0`). It lives in `data/app-meta.js` (`version`), in the first entry of `data/changelog.js`, and in `sw.js` (`VERSION`).
- `data/changelog.js` is newest first. Each entry is `{version, date, title, items:[{type, text}]}` where `date` is ISO `YYYY-MM-DD` and `type` is `feature`, `update`, `correction` or `content`. Write plain sentences, sentence-case titles, no emoji, and start an item with the feature name and a colon.
- New version notice (1.23.3): an open app asks the site for `data/app-meta.js` (at start, when it comes back to the front, at most every 5 minutes) and shows “Version … is out. Tap to update.” when the version there is higher. So the version in `data/app-meta.js` must go up on every publish.
- For every release: add the changelog entry at the top, update `version` in `data/app-meta.js`, set `VERSION` in `sw.js` to the same version (this makes returning users get the new files), and update "Latest version December 2026" in `index.html`, `data/app-meta.js` and this README.
- The unseen badge is keyed on the version string: visitors see a count of entries newer than the last version they opened on the What's new page.
- Storage keys start with `mrm:v1:`, and cache names start with `mmwghmanual-`. All isaymotion apps share one origin (`isaymotion.github.io`), so keep both unique per app. Do not change them after release, or saved data will be lost.

## Attribution

App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com

A tool for the Psychiatry and Public Mental Health Residency Training Program, Mariveles Mental Wellness and General Hospital. Everything you enter stays on this device unless you export it; nothing is sent to a server.
