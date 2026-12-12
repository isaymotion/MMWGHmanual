/* "What changed": where this app differs from the printed MMWGH PPMH-RTP Manual 2026 (Version 4).
   Public facts only: no resident names, no schedule details, nothing from the private data file.
   Groups: updated (content brought up to date), fixed (spelling slips corrected),
   asPrinted (kept exactly as printed while the program checks them). Each item: {where, href, text}. */
window.MANUAL_CHANGES = {
  asOf: '2026-12-12',
  intro: 'The app follows the printed manual (Version 4, effective August 31, 2026) word for word, with three kinds of exceptions. They are listed here so you know when the app and the printed copy will not match.',
  updated: [
    { where: 'Section 12', href: '#/s/s12', text: 'The resident roster is updated to January 2027. Every resident has moved up one year level, the new Chief Resident is shown, the 2026 graduates are listed under Graduates, and the five first year residents of 2027 are added.' },
    { where: 'Section 4', href: '#/s/s04', text: 'The residents in the organizational chart are updated to January 2027. The chart pages printed in the manual (residents as of July 15, 2026) are still shown as printed, with photographs, once the private data file is imported.' },
    { where: 'Section 2', href: '#/s/s02', text: 'Figure 11 is the June 2026 resident photograph, as printed. Its caption keeps the Chief Resident at that time; Section 12 has the current roster.' }
  ],
  fixed: [
    { where: 'Appendix II', href: '#/s/a02', text: '“Intergrate” → “Integrate”, “Jornal” → “Journal”, “neurocognitve” → “neurocognitive”, “Electroencephalograpy” → “Electroencephalography”, “Feeback” → “Feedback”, and a stray empty entry removed from one ILO list.' },
    { where: 'Appendix IV', href: '#/s/a04', text: 'Spelling slips corrected in the research tables (“with”, “Region III”, “HIV”).' },
    { where: 'Appendix IX', href: '#/s/a09', text: '“Septemper” → “September” in the outpatient census tables.' },
    { where: 'Everywhere', text: 'Line breaks, hyphenation at line ends and scanning errors were tidied when the pages were transcribed. Form pages that are too small to read in the scan can always be opened as the original page image.' }
  ],
  asPrinted: [
    { where: 'Sections 4–5, Appendix I', href: '#/s/s05', text: 'A few faculty names, middle initials, suffixes and position titles are printed differently in different parts of the manual. The app shows each one as printed in that place.' },
    { where: 'Section 2', href: '#/s/s02', text: 'The faculty counts in the history do not match the Section 5 roster, and the hospital’s beginnings are dated both to “the 1850s” and to 1882.' },
    { where: 'Sections 6 and 9', href: '#/s/s09', text: 'The Addiction Psychiatry rotation is given as three months in one place and two months in another. The Forensic Psychiatry rotation is placed in the second year in one place and across the second and third years in another. The Toxicology rotation is not mapped the same way in every curriculum table.' },
    { where: 'Section 7', href: '#/s/s07', text: 'The first-year probation rules mention both “two” and “three” ratings, and the manual does not say what happens with a grade below 70.' },
    { where: 'Section 10.2.3', href: '#/s/s10', text: 'The AI policy is cited as Section 7.4; in this edition it is Section 7.6.' },
    { where: 'Appendix III', href: '#/s/a03', text: 'The oral examination form refers to items “4C/4D”. On the Grand Rounds form the Attitude weight is printed as 20 in one place and 16 in another. The fill-in versions add up the weights exactly as printed, so check totals before signing.' },
    { where: 'Appendix IV', href: '#/s/a04', text: 'One study’s research agenda area and one study without a listed adviser are kept as printed.' },
    { where: 'Appendix IX', href: '#/s/a09', text: 'Two printed totals do not equal the sum of their rows (14,209 vs 14,184 and 19,236 vs 19,240). The totals are shown as printed.' }
  ]
};
