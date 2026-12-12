# Transcribing Appendix II (PPMHRTP Curriculum and Syllabi) — scanned pages

SOURCE PDF (read-only): /mnt/user-data/uploads/MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf
Appendix II runs PDF pages 157–209. Every page is an IMAGE (no text layer). Each page has the same hospital letterhead
(DOH / Central Luzon Center for Health Development / MARIVELES MENTAL WELLNESS AND GENERAL HOSPITAL / address line) — IGNORE the letterhead and page numbers.
Each course syllabus (~2 pages) has: a title like "INTRODUCTION TO PSYCHIATRY & ETHICS IN PSYCHIATRY SYLLABUS" + "Year Level 1",
then sections like I. Course Description, II. Alignment to the MMWGH-PPMH Residency Training Program Intended Learning Outcomes (ILO),
III. Intended Learning Course Outcomes (ILCO), IV. Learning Outcomes and OBE Mapping (table), V. Course Content Outline (table),
VI. Teaching-Learning Strategies, VII. References. (Exact headings vary — copy what is printed.)

TOOLS: tesseract is at /usr/local/bin/tesseract. Render: `pdftoppm -r 220 -f N -l N -png <pdf> /home/claude/a02/work<PART>/p`
OCR: `tesseract <png> - --psm 4`. ALWAYS proofread against the image by viewing it (or zoomed PIL crops, e.g. top/bottom halves)
with the Read tool. Tables MUST be transcribed from the image (OCR scrambles columns). Check every code like ILO1, ILO 5, numbers, years.

YOUR RANGE: transcribe every syllabus whose TITLE appears on a page in your range. If your last syllabus continues past your range,
keep going until it ends. If your range STARTS in the middle of a syllabus that began earlier, skip that leftover part (another agent has it).
If any page in range is not a syllabus (e.g. a curriculum overview/map page), transcribe it too, in order.

OUTPUT: a JSON array of blocks written to /home/claude/a02/part<PART>.json (UTF-8, valid JSON). In order. Block types:
- {"h":"?","t":"<Syllabus title in Title Case, e.g. Introduction to Psychiatry & Ethics in Psychiatry Syllabus>"} — one per syllabus (ALWAYS "?" for h; numbering is added later)
- {"p":"Year Level 1"} right after it (as printed)
- {"h3":"I. Course Description"} for each numbered section heading, as printed
- {"p":"..."} paragraphs, re-joined into single lines (undo line wrapping). **double asterisks** for short bold lead-ins (e.g. "**ILO1:** Demonstrate ...") where printed bold
- {"ul":[...]} bullets, {"ol":[...]} numbered lists (drop the printed numbers)
- {"table":{"head":[...],"rows":[[...]]},"cap":"<syllabus short name>: <table name>"} — every row/cell; multi-line cells joined with spaces; list inside a cell joined with " • "; "" for empty
- {"note":"..."} only for small print
Plain text only, no HTML. Keep wording EXACTLY as printed (official document); only fix line wraps and obvious OCR errors (verify against the image). Keep printed typos as printed.

CHECK: `python3 -c "import json;b=json.load(open('/home/claude/a02/part<PART>.json'));print(len(b),'blocks',sum(1 for x in b if 'h' in x),'syllabi',sum(1 for x in b if 'table' in x),'tables')"`

FINAL REPLY (under 150 words): the check line; the syllabus titles in order with their PDF start pages; any text you could not read confidently (PDF page + where).
