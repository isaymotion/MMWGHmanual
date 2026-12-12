# Writing Quick answers + Quiz items for the MMWGH Residency Manual app

Source: the JSON file given (manual sections as block arrays: h = subsection number + t title, p/ul/ol/table/callout/cards/org/people blocks). Use ONLY this text. No outside knowledge, no guessing. If the manual doesn't say it, don't ask it.

Readers: psychiatry residents (first to third years), consultants and staff of the Psychiatry and Public Mental Health Residency Training Program (PPMH-RTP), Mariveles Mental Wellness and General Hospital (MMWGH). They use "Quick answers" to look up rules fast on duty, and the Quiz for orientation / self-check.

## 1. Quick answers  → write /home/claude/content/<batch>_qa.json
Array of objects:
{"id":"qa-s07-01","sec":"s07","sub":"7.2","topic":"Promotion","q":"What grade do I need to be promoted to the next year level?","a":"A short, exact answer…","tags":["promotion","grade"]}
- Questions a resident/consultant would actually ask ("How many…", "Who…", "When is…", "What happens if…", "What do I need for…"). Practical rules, numbers, deadlines, requirements, roles, policies first; history/trivia only where useful.
- Answer: 1–4 sentences OR a short list joined with " • " (bullet separator). Use **bold** for the key number/term. Keep exact figures, names, percentages, deadlines as written. Quote wording for policies when precision matters.
- sub = the subsection number the answer comes from ("" if the section has none). topic = 1–3 word group label (reused across items in a section, ~3–8 topics per section).
- Ids: qa-<sec>-NN, two-digit, in reading order.
- Cover each subsection that contains rules or facts; be comprehensive but don't duplicate.

## 2. Quiz  → write /home/claude/content/<batch>_quiz.json
{"id":"qz-s07-01","sec":"s07","sub":"7.2","level":1,"q":"…?","options":["…","…","…","…"],"answer":2,"why":"One-sentence explanation citing the manual fact."}
- 4 options, exactly one correct per the manual; distractors plausible and from the same domain (other numbers/roles/sections in the manual are ideal distractors). No "all of the above"/"none of the above". Vary the answer position.
- level: 1 = orientation basics (everyone should know), 2 = detail, 3 = fine print.
- Ids: qz-<sec>-NN.
- Test what matters to a resident: requirements, policies, timelines, who does what, program identity (vision/mission/core values), structure.

## Output
Write both files as valid JSON (check with python3 -m json.tool). Then reply with: counts per section, and any manual passages that were ambiguous/contradictory (don't resolve them, just list).
Don't write any other files.
