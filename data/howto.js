/* How to Use: this app's own guide topics and tour steps. Shared topics (menu, Aa, backup, offline, install, updates) come from js/tour.js.
   Format and writing rules: app-howto-tour skill. Test after any change: python scripts/check_howto.py <app>.
   Staff app: tours only point. They stay out of the Faculty, Organizational Structure, Roster, Mentors and Private data screens. */
window.HOWTO = {
  prefix: 'mrm:v1:',
  restore: ['lastRead'],   // a tour opens Section 7; put the reader's own place back afterwards
  quick: ['around', 'answers', 'read', 'residency', 'quiz', 'display', 'backup'],
  topics: [
    {
      id: 'answers', title: 'Get a quick answer', summary: 'Leave, grades, duties and more',
      body: [
        { steps: ['Tap **Answers** at the bottom, or **Quick answers** in the menu.', 'Type a word in the box, such as leave, grade or duty.', 'Tap a question to see its answer.', 'Follow the link under the answer to read the exact part of the manual.'] },
        'You can also slide the row of buttons to see the questions for one section.'
      ],
      tour: [
        { quick: true, at: '#/answers', target: '#qa-find', title: 'Ask a quick question', text: 'Type a word such as leave, grade or duty. Each answer links to the exact part of the manual.' },
        { at: '#/answers', target: 'main details summary', title: 'Open an answer', text: 'Tap a question to see its answer and where it comes from.' }
      ]
    },
    {
      id: 'read', title: 'Read and mark the manual', summary: 'Sections, bookmarks and notes',
      body: [
        'Home and **Contents** list all the sections and appendices. **In this section**, near the top of the page, jumps to the part you need.',
        'Tap the **bookmark** beside a heading to keep it. Each section also has a **My notes** box at the end. Your bookmarks and notes are together in **Saved**.',
        'Home remembers the last section you opened.',
        'The app follows the printed manual, with a few exceptions. **What changed** in the menu lists them.'
      ],
      tour: [
        { quick: true, at: '#/s/s07', target: ['main details.jump summary', 'main h1'], title: 'Jump to the part you need', text: 'Most sections start with a list of their parts, so you do not have to scroll.' },
        { at: '#/s/s07', target: 'main .sec-head__mark', title: 'Keep a bookmark', text: 'Tap this to find the section again in Saved.' },
        { at: '#/saved', target: 'main .page__head', title: 'Bookmarks and notes', text: 'Everything you bookmark or write in My notes is listed here.' }
      ]
    },
    {
      id: 'residency', title: 'Track your residency', summary: 'Checklist, portfolio and research',
      body: [
        { steps: ['Open **My residency** from Home or the menu.', 'Choose your year level: first year, second year or third year.', 'Tick each requirement as you finish it.'] },
        '**Portfolio** keeps your case log, supervision, journal club and presentations. **Research** follows your paper from proposal onwards.',
        { note: 'In the case log, use a case code only, such as MW-B12. Never type a patient’s name or initials.' },
        'What you enter stays on this device. It is your own record and does not replace the forms you submit to the program.'
      ],
      tour: [
        { quick: true, at: '#/track', target: ['main .trk-year', 'main .page__head'], title: 'Your own checklist', text: 'Choose your year level to see the rotations, exams and evaluations you need this year.' },
        { at: '#/track', target: 'main a[href="#/track/portfolio"]', title: 'Your portfolio', text: 'Keep your case log, supervision and presentations here. Use case codes only, never names or initials.' },
        { at: '#/track', target: 'main a[href="#/track/research"]', title: 'Your research', text: 'Follow each step of your paper here.' }
      ]
    },
    {
      id: 'quiz', title: 'Test yourself', summary: 'Before orientation, evaluations or the HR exam',
      body: [
        'Tap **Quiz**. **Quick 10** takes ten random questions from the whole manual. **Orientation basics** covers what new residents and staff need to know first.',
        'You can also take a quiz on one section. At the end you can review the ones you missed, with a link to that part of the manual.'
      ],
      tour: [
        { quick: true, at: '#/quiz', target: 'main a[href="#/quiz/quick"]', title: 'Check what you remember', text: 'Quick 10 is a short quiz from the whole manual. Orientation basics is a good start if you are new.' }
      ]
    },
    {
      id: 'forms', title: 'Fill in a form', summary: 'Evaluation and development forms',
      body: [
        { steps: ['Open **Fill-in forms** in the menu and choose the form.', 'Fill it in on your phone or laptop. Your draft is kept on this device.', 'Print it or save it as a PDF.'] },
        { note: 'The app does not submit the form for you. Drafts are included in your backup file, so keep that file private.' }
      ],
      tour: [{ at: '#/forms', target: 'main a[href="#/forms/a03-1"]', title: 'Choose a form', text: 'Fill it in here, then print it or save it as a PDF.' }]
    },
    {
      id: 'private', title: 'Open the members’ pages', summary: 'Names, photos, CVs, calendar and mentors',
      body: [
        'Anything that names people is for approved members of the department. Everything else in the manual is open to everyone.',
        { steps: ['Open **Members’ pages** in the menu.', 'Tap **Sign in with Google** and use the same account as in Psych Tickler.', 'Type the Psych Tickler join code, once on each device.', 'Wait for the download to finish. After that the pages work offline, and new versions arrive by themselves.'] },
        'If you are not in Psych Tickler yet, ask to join there first. One approval opens both apps.',
        { note: 'Do not share screenshots of these pages. Sign out before you lend or sell your device; that erases them from it.' }
      ]
    }
  ]
};
