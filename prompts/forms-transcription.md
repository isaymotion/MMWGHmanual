# Transcribing blank evaluation / development FORMS (scanned pages)

SOURCE PDF (read-only): /mnt/user-data/uploads/MMWGH_PPMH_RTP_Manual_2026_FINAL-FINAL.pdf
Pages are IMAGES (no text layer). Most pages carry a hospital letterhead (DOH / Central Luzon Center for Health Development /
MARIVELES MENTAL WELLNESS AND GENERAL HOSPITAL / address) — ignore letterheads, logos and page numbers.
These are BLANK form templates (no filled-in personal data). If you ever see filled-in personal data, do not transcribe it; mention it.

TOOLS: tesseract at /usr/local/bin/tesseract. Render: `pdftoppm -r 220 -f N -l N -png <pdf> <yourfolder>/p`; OCR `tesseract <png> - --psm 4`.
ALWAYS proofread against the image by viewing it (zoomed PIL crops help) with the Read tool. Transcribe tables from the image.

OUTPUT: JSON array of blocks, UTF-8, valid JSON, in page order. For EACH distinct form:
- {"h":"?","t":"<Form title in Title Case as printed, e.g. Resident's Competency Evaluation Form>"}
- {"pages":[210,211,212]} — the PDF page numbers this form occupies (REQUIRED, right after the h)
- {"p":"Form No. MMH-…"} if a form/document number is printed (e.g. "MMH-PETRU-04-…" in a footer) — copy exactly
- then the form's content in order: {"h3":"…"} headings/parts/domains, {"p":"…"} instructions and labels,
  {"ul":[…]}/{"ol":[…]} lists, {"table":{"head":[…],"rows":[[…]]},"cap":"<form short name>: <table name>"} for rating grids/criteria tables.
  For rating grids, keep the criteria text in the first column and the printed scale columns as headers; leave the rating cells "".
  Blank lines for names/signatures/dates: write them as a {"p"} like "Name of Resident: ____  Year Level: ____  Date: ____".
- {"note":"…"} for footnotes / small print.
Plain text only, no HTML. Keep wording EXACTLY as printed; fix only line wraps and OCR errors; keep printed typos.
If a page is a spreadsheet-like screenshot too small to read reliably even zoomed, transcribe what is legible and add
{"note":"Parts of this page are too small to read in the scan; see the original page."}.

CHECK: python3 -c "import json;b=json.load(open('<yourfile>'));print(len(b),'blocks',sum(1 for x in b if 'h' in x),'forms',sum(1 for x in b if 'table' in x),'tables')"
FINAL REPLY (under 150 words): the check line; form titles in order with their PDF pages; anything unreadable (page + where).
