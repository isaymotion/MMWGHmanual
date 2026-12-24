/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.23.3',
    date: '2026-12-24',
    title: 'The app tells you when a new version is out',
    items: [
      { type: 'feature', text: 'When a newer version of the manual is published, a small bar appears: “Version … is out. Tap to update.” Tap it and the app reloads with the new version. Your notes, bookmarks and progress stay.' }
    ]
  },
  {
    version: '1.23.2',
    date: '2026-12-24',
    title: 'Section 11 roster is for members',
    items: [
      { type: 'correction', text: 'The roster of graduates in Section 11 now opens for members only, like the other pages that name people.', href: '#/s/s11' },
      { type: 'correction', text: 'For the admin: after you choose a private data file, the result and the Send to the cloud button now appear right there.', href: '#/private' }
    ]
  },
  {
    version: '1.23.1',
    date: '2026-12-24',
    title: 'Names are no longer in the public files',
    items: [
      { type: 'correction', text: 'Pages that name residents and faculty now reach members only through the cloud. The admin adds them from a private file on Members’ pages.', href: '#/private' }
    ]
  },
  {
    version: '1.23.0',
    date: '2026-12-24',
    title: 'Members’ pages: sign in with Google',
    items: [
      { type: 'feature', text: 'Members’ pages: names, photos, faculty CVs, signed agreements, the calendar and the mentor list now open with a Google sign-in and the Psych Tickler join code. No more file or passphrase.', href: '#/private' },
      { type: 'update', text: 'Rosters, the organizational chart, the research list and the quick answers and quiz questions that name people are now for members only.' },
      { type: 'feature', text: 'New versions arrive by themselves, and the pages still work offline.' }
    ]
  },
  {
    version: '1.22.0',
    date: '2026-12-24',
    title: 'How to Use, with a guided tour',
    items: [
      { type: 'feature', text: 'New How to Use page in the menu: short guides to each part of the app. Tap Show me on a topic and the app points to the real buttons, one step at a time. New users are offered a short tour the first time they open the app.', href: '#/how-to-use' }
    ]
  },
  {
    version: '1.21.1',
    date: '2026-12-23',
    title: 'Links open the exact part',
    items: [
      { type: 'correction', text: 'Some links from Quick answers and Quiz opened the top of the section instead of the exact part, for example 7.7.3 on leaves. They now go straight to it.', href: '#/s/s07/7.7.3' }
    ]
  },
  {
    version: '1.21.0',
    date: '2026-12-23',
    title: 'Cleaner top bar and Home',
    items: [
      { type: 'update', text: 'Cleaner top bar on phones, the same as the Kaplan and Stahl apps: menu, back, forward, the app name, a search button and Aa. Tap the search button to search full screen; Cancel closes it.' },
      { type: 'update', text: 'Light, dark and match device now sit in Aa on phones, with text size and colour.' },
      { type: 'update', text: 'Calmer Home: search, continue reading, then Quick answers, Quiz, My residency and Saved, and the sections.' },
      { type: 'update', text: 'The last tab is now More, which opens the whole menu. My residency is on Home and in the menu.' }
    ]
  },
  {
    version: '1.20.0',
    date: '2026-12-23',
    title: 'Full screen from the sidebar button',
    items: [
      { type: 'feature', text: 'On computers and iPad landscape, press the sidebar button once to hide the menu and again for full screen: the top bar, menu and bottom tabs disappear and the page fills the screen. On iPad portrait one press does it. The round button in the top-right corner, or Esc, brings everything back.' }
    ]
  },
  {
    version: '1.19.1',
    date: '2026-12-23',
    title: 'Clear top bar on iPhone',
    items: [
      { type: 'correction', text: 'On newer iPhones the top bar could look blurred when the app was opened from the Home Screen. It now stays clear of the blurred area.' }
    ]
  },
  {
    version: '1.19.0',
    date: '2026-12-17',
    title: 'Save the app for offline use',
    items: [
      { type: 'feature', text: 'New Offline copy panel at the bottom of every page, under Back up your data: see whether the whole app is saved on this device, how big it is and whether an update is waiting, then download it (or remove it) in one tap. Once saved, the app opens with no signal.' }
    ]
  },
  {
    version: '1.18.0',
    date: '2026-12-16',
    title: "Residency Portfolio",
    items: [
      { type: 'feature', text: "Residency Portfolio: a new Portfolio tab in My residency. Log de-identified cases by post and diagnosis (codes only, never names), supervision sessions in the Clinical Supervision Notes format of 8.6 (with Copy notes), journal club appraisals as 8.3.4 asks, with an NNT/NNH calculator, and presentations and mentoring sessions.", href: '#/track/portfolio' },
      { type: 'feature', text: "The Portfolio summary checks the manual's rules for you: a new-case and a continuing-case supervision every month, mentoring and journal club every quarter, and a Grand Rounds score of at least 75%.", href: '#/track/portfolio' },
      { type: 'feature', text: "Summary for your evaluation: download a CSV or print a one-page summary with counts and completion only (no case codes, names or notes), under a code you choose. Your full entries stay on this device and in your backups." }
    ]
  },
  {
    version: '1.17.0',
    date: '2026-12-12',
    title: "Colour themes",
    items: [
      { type: 'feature', text: "Colour themes: tap Aa to pick one of 12 colours for the app — App colour, Pocket LCD, 8-bit Red, Indigo, Pastel, Sepia, High contrast, OLED black, Ube, Mango, Jeepney and Manila Bay sunset. Each works with light and dark mode (Pocket LCD is light only, OLED black is dark only). Your choice is saved on this device and in backups. Also in About › Settings." }
    ]
  },
  {
    version: '1.16.0',
    date: '2026-12-12',
    title: "What changed from the printed manual, and a final check",
    items: [
      { type: 'feature', text: "What changed: a new page listing every place where the app differs from the printed manual. It covers the January 2027 roster update, the spelling slips that were corrected, and the items kept exactly as printed while the program checks them. Find it under What’s new, About, or the menu.", href: '#/changes' },
      { type: 'update', text: "Offline: the original form pages (Appendices III and V) are now saved for offline use the first time you open the app, not only after you view them." },
      { type: 'fix', text: "Quiz: “Review missed” now says “Nothing to review” instead of “Page not found” when you have no missed questions.", href: '#/quiz' },
      { type: 'update', text: "Final check of the whole app: every page in light and dark mode, search, offline use and printing." }
    ]
  },
  {
    version: '1.15.2',
    date: '2026-12-12',
    title: "Kaplan Quiz Bee in My residency",
    items: [
      { type: 'feature', text: "My residency now lists the Annual Kaplan Quiz Bee (June) for every year level, with a link to the new Quiz Bee prep in the Kaplan Study app: a study plan to June, rapid-fire and team rounds, weak spots and peer review sessions.", href: '#/track' }
    ]
  },
  {
    version: '1.15.1',
    date: '2026-12-12',
    title: "Calendar corrections",
    items: [
      { type: 'fix', text: "Calendar corrections, and support for events whose day is still to be announced. Re-import the updated private data file to see them.", href: '#/track/calendar' }
    ]
  },
  {
    version: '1.15.0',
    date: '2026-12-12',
    title: "Program calendar and supervisors and mentors (private data)",
    items: [
      { type: 'feature', text: "Calendar (My residency → Calendar): the 2027 Grand Rounds schedule plus graduation (April 22) and the oral examination (September 20–24). Pick your name to see your own Grand Rounds date and a countdown. Add one event or all of them to your phone’s calendar.", href: '#/track/calendar' },
      { type: 'feature', text: "Supervisors and mentors (My residency → Mentors): each resident’s two supervisors and mentor, with your own shown first. Includes quick links to the supervision and mentoring logs.", href: '#/track/mentors' },
      { type: 'update', text: "The schedule and the assignments name residents, so they are only in the locked private data file. Import the updated file (December 12, 2026) under Private data to see them.", href: '#/private' }
    ]
  },
  {
    version: '1.14.0',
    date: '2026-12-12',
    title: "Fill-in forms, a tidier top bar, and My residency in the bottom bar",
    items: [
      { type: 'feature', text: "Fill-in forms: all 17 forms from Appendices III and V can now be filled in on your phone. That includes the RCEF, oral exam, Grand Rounds, case presentation, didactics, journal, psychotherapy, research, mentoring and supervision logs, the 360-degree evaluation, LDNA and e-IDP. Your answers save as you type. Print or save as PDF with the hospital name on top.", href: '#/forms' },
      { type: 'feature', text: "Weighted forms add themselves up: the oral exam and Grand Rounds show Weight × Rating ÷ 5 and a total, and the RCEF shows each domain's average. Check the figures before signing." },
      { type: 'feature', text: "Every form in Appendices III and V now has a 'Fill in this form' button.", href: '#/s/a03' },
      { type: 'update', text: "Bottom bar: My residency replaces Menu. Open the menu with the ☰ button at the top left, which now shows the What’s new badge." },
      { type: 'fix', text: "The top bar on phones is now one row of buttons with the search box below, at every text size. The title shortens to “MMWGH Manual” on small screens." }
    ]
  },
  {
    version: '1.13.0',
    date: '2026-12-12',
    title: "My residency: year-level checklist and research tracker",
    items: [
      { type: 'feature', text: "My residency: choose your year level and tick off what that year requires. The list covers rotations, courses, the first-year probation ratings, RCEF, IPCR, the 360-degree evaluation, written and oral exams, Grand Rounds and didactics attendance. Third years also get the graduation requirements. Every item links to its source in the manual.", href: '#/track' },
      { type: 'feature', text: "Research tracker: add your research study and case report, then follow each one through the stages the department uses (proposal, technical review, ethics, data gathering, presentation, submission). Each project keeps its adviser, next deadline and notes.", href: '#/track/research' },
      { type: 'update', text: "Home now has a My residency tile showing your progress for the year. Like your notes, everything in it stays on this device and is included in backups." }
    ]
  },
  {
    version: '1.12.0',
    date: '2026-12-12',
    title: "Quick answers and quiz for the whole manual: syllabi, evaluation forms and more",
    items: [
      { type: 'content', text: "Quick answers now cover the whole manual. New ones cover the course syllabi (year level, sessions, coverage, assessment), the evaluation forms (scales, weights and who rates you), research outputs, hospital statistics and awards.", href: '#/answers/a03' },
      { type: 'content', text: "Quiz: 110 more questions on Section 13 and Appendices II, III, IV and IX.", href: '#/quiz' }
    ]
  },
  {
    version: '1.11.0',
    date: '2026-12-12',
    title: "Quick answers and quiz: Teaching, Clinical Training, Facilities and Wellness",
    items: [
      { type: 'content', text: "Quick answers: 88 more, covering Sections 8–11. Topics include Grand Rounds, didactics, case conferences, mentoring and supervision, duty hours and JROD/SROD roles, every rotation, community programs, facilities, telepsychiatry rules and the Resident Wellness Program.", href: '#/answers/s09' },
      { type: 'content', text: "Quiz: 82 more questions on Sections 8–11.", href: '#/quiz/s09' }
    ]
  },
  {
    version: '1.10.0',
    date: '2026-12-12',
    title: "Quick answers and quiz: Curriculum and Academic Policies",
    items: [
      { type: 'content', text: "Quick answers: 93 more, covering Section 6 (Curriculum) and Section 7 (Academic Policies). Topics include probation, promotion grades, removal exams, graduation, extension, the AI policy, attendance and tardiness, leave, and the Code of Conduct.", href: '#/answers/s07' },
      { type: 'content', text: "Quiz: 88 more questions on Sections 6 and 7.", href: '#/quiz/s07' }
    ]
  },
  {
    version: '1.9.0',
    date: '2026-12-12',
    title: 'Quick answers, Quiz, and Saved bookmarks and notes',
    items: [
      { type: 'feature', text: 'New bottom bar: Home, Answers, Quiz, Saved and Menu. What’s new and About are now in the Menu.' },
      { type: 'feature', text: 'Quick answers: short answers to common questions about the program, each linked to the exact part of the manual. You can filter them by section or by typing a word. The first 42 cover Sections 1–5. More sections are coming in the next updates.', href: '#/answers' },
      { type: 'feature', text: 'Quiz: 44 questions on Sections 1–5, including the vision, mission and core values. There are Orientation basics, Quick 10, by-section and Review missed rounds, plus a score history.', href: '#/quiz' },
      { type: 'feature', text: 'Bookmarks: tap the bookmark button beside any section, subsection or quick answer. Everything you save appears under Saved.', href: '#/saved' },
      { type: 'feature', text: 'My notes: every section now ends with a private notes box. Notes stay on this device and are included in backups.' }
    ]
  },
  {
    version: '1.8.0',
    date: '2026-12-12',
    title: 'The whole manual is in: Appendices I, IV, VI and VII',
    items: [
      { type: 'content', text: 'Appendix IV Research Outputs: the research agenda, 13 research activities and 17 scholarly outputs (2024–2026).', href: '#/s/a04' },
      { type: 'content', text: 'Appendix I Faculty Curriculum Vitae: the 15 faculty members, each with their CV once the private data file is imported.', href: '#/s/a01' },
      { type: 'content', text: 'Appendix VI: summaries of the agreements with TRC Bataan, AUFMC and BGHMC.', href: '#/s/a06' },
      { type: 'content', text: 'Appendix VII: the laboratory services and 12-lead ECG attestations, with the full list of in-house laboratory tests.', href: '#/s/a07' },
      { type: 'feature', text: 'With the new private data file, faculty CVs and the signed agreements can be viewed and printed on this device. Re-import the updated file under Private data.', href: '#/private' },
      { type: 'correction', text: 'Appendix IV: spelling slips corrected (“with”, “Region III”, “HIV”).' }
    ]
  },
  {
    version: '1.7.0',
    date: '2026-12-12',
    title: 'Appendices III and V: evaluation and development forms',
    items: [
      { type: 'content', text: 'Appendix III Evaluation Forms: all 15 forms, from the Resident’s Competency Evaluation Form to the 360-Degree Evaluation, each with its rating criteria and the original pages.', href: '#/s/a03' },
      { type: 'content', text: 'Appendix V: the Learning and Development Needs Assessment (LDNA) and Individual Development Plan (e-IDP) forms.', href: '#/s/a05' },
      { type: 'feature', text: 'Tap “Original form”, then “Print this form” to print a blank copy of any form.' },
      { type: 'correction', text: 'Appendix II: spelling slips corrected (electroencephalography, neurocognitive, integrate, journal, feedback, ILO list).', href: '#/s/a02' }
    ]
  },
  {
    version: '1.6.0',
    date: '2026-12-12',
    title: 'Appendix II: all 23 course syllabi',
    items: [
      { type: 'content', text: 'Appendix II PPMHRTP Curriculum and Syllabi: all 23 course syllabi, each with its course description, ILO alignment, learning outcomes and OBE mapping, course outline, strategies and references. Use the list at the top to jump to a course.', href: '#/s/a02' }
    ]
  },
  {
    version: '1.5.0',
    date: '2026-12-12',
    title: 'Resident roster updated to January 2027',
    items: [
      { type: 'update', text: 'Section 12: every resident moved up one year level, the new Chief Resident is listed, the 2026 graduates are listed under Graduates, and the five new first year residents for 2027 are added.', href: '#/s/s12' },
      { type: 'update', text: 'Section 4: the residents in the organizational chart are updated to January 2027.', href: '#/s/s04' }
    ]
  },
  {
    version: '1.4.1',
    date: '2026-12-12',
    title: 'Spelling fix',
    items: [
      { type: 'correction', text: 'Appendix IX: “Septemper” corrected to “September” in the outpatient tables.', href: '#/s/a09' }
    ]
  },
  {
    version: '1.4.0',
    date: '2026-12-12',
    title: 'Sections 12–13, Appendices VIII–IX, new icon',
    items: [
      { type: 'content', text: 'Section 12 Roster of Resident Physicians, by year level. Photos, ages, schools and internships appear once the private data file is imported.', href: '#/s/s12' },
      { type: 'content', text: 'Section 13 Awards and Recognition of the program and department.', href: '#/s/s13' },
      { type: 'content', text: 'Appendix VIII List of References (95 references) and Appendix IX Relevant Hospital Statistics (admission and outpatient census tables for 2024 to 2026).', href: '#/s/a09' },
      { type: 'update', text: 'New app icon (the MMWGH seal) and a new home-screen name, “MMWGH Manual”. On iPhone and iPad, remove and re-add the app to see them; your settings are kept.' },
      { type: 'feature', text: 'A new private data file adds the residents’ details. Import it again under Private data with the same passphrase.', href: '#/private' }
    ]
  },
  {
    version: '1.3.0',
    date: '2026-12-12',
    title: 'Sections 9–11',
    items: [
      { type: 'content', text: 'Section 9 Clinical Training and Case Exposure: schedule of activities, every rotation with its competencies, multidisciplinary and community programs, and affiliations.', href: '#/s/s09' },
      { type: 'content', text: 'Section 10 Facilities and Resources: clinical facilities, educational resources and references, and the telepsychiatry policy.', href: '#/s/s10' },
      { type: 'content', text: 'Section 11 Resident Wellness and Graduate Outcomes: the wellness program, SBPP results, and the roster of graduates by batch.', href: '#/s/s11' }
    ]
  },
  {
    version: '1.2.0',
    date: '2026-12-12',
    title: 'Sections 7–8',
    items: [
      { type: 'content', text: 'Section 7 Academic Policies: application and pre-residency selection, evaluation and promotion, graduation and extension, evaluation tools, the AI policy, attendance and leaves, and the code of conduct.', href: '#/s/s07' },
      { type: 'content', text: 'Section 8 Teaching, Learning, Supervision & Mentoring: the four pillars, core and other training activities, and the mentoring and supervision frameworks.', href: '#/s/s08' }
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-12',
    title: 'Sections 5–6 and a locked private data file',
    items: [
      { type: 'content', text: 'Section 5 Faculty: roles, faculty development, supervision, mentoring, and the roster of training faculty.', href: '#/s/s05' },
      { type: 'content', text: 'Section 6 Curriculum: objectives, prescribed and intended learning outcomes, curriculum components and map, and the course outline for each year level.', href: '#/s/s06' },
      { type: 'content', text: 'Section 4 now also lists the Chief Resident and the residents of each year level.', href: '#/s/s04' },
      { type: 'feature', text: 'The private data file is now locked with a passphrase. Import the new file with the passphrase from the program; the older unlocked file no longer works.', href: '#/private' },
      { type: 'feature', text: 'Faculty photos and profiles appear in the roster once the private data file is imported.' }
    ]
  },
  {
    version: '1.0.0',
    date: '2026-12-12',
    title: 'First release: Sections 1–4',
    items: [
      { type: 'feature', text: 'The manual as an app: contents, a reader for each section, search across the whole manual, light and dark theme, text size, and works offline once opened.' },
      { type: 'content', text: 'Section 1 Revision History, Section 2 Brief History of the Hospital and Program, Section 3 Mission, Vision, and Core Values, and Section 4 Organizational Structure.', href: '#/s/s01' },
      { type: 'feature', text: 'Private data: photos and personal details of faculty and residents are not published. Import the department’s private data file to see them on your own device only.', href: '#/private' }
    ]
  }
];
