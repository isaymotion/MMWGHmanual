/* Residency Portfolio (My residency › Portfolio): case log, supervision log, journal club appraisals,
   presentations and mentoring sessions. Rules come from the manual; each rule links to its source section.
   Everything the resident enters stays on this device (mrm:v1:pf.*) and is included in backups.
   The export holds counts and completion only: no case codes, no free text. */
window.PORTFOLIO = {
  /* Where the case was seen: the hospital posts (data/hospital.js) plus the rotation sites in §9. */
  posts: [
    { code: 'MW', name: 'Male Ward' },
    { code: 'FW', name: 'Female Ward' },
    { code: 'GND', name: 'Geriatric and Neurodevelopmental' },
    { code: 'ACIU', name: 'ACIU and Admitting' },
    { code: 'ER', name: 'Emergency Room' },
    { code: 'OPU', name: 'Outpatient Unit' },
    { code: 'INF', name: 'Infirmary / Isolation' },
    { code: 'CL', name: 'Consultation-Liaison' },
    { code: 'ADD', name: 'Addiction (TRC)' },
    { code: 'FOR', name: 'Forensic' },
    { code: 'NEU', name: 'Neurology' },
    { code: 'CAP', name: 'Child and Adolescent' },
    { code: 'GER', name: 'Geriatric Psychiatry' },
    { code: 'PMH', name: 'Public Mental Health / Community' },
    { code: 'OTH', name: 'Other' }
  ],
  /* Primary diagnosis group (DSM-5-TR chapters, grouped). */
  dx: [
    'Schizophrenia spectrum and other psychotic disorders',
    'Bipolar and related disorders',
    'Depressive disorders',
    'Anxiety disorders',
    'Obsessive-compulsive and related disorders',
    'Trauma- and stressor-related disorders',
    'Dissociative disorders',
    'Somatic symptom and related disorders',
    'Feeding and eating disorders',
    'Sleep-wake disorders',
    'Substance-related and addictive disorders',
    'Neurocognitive disorders (delirium, dementia)',
    'Neurodevelopmental disorders',
    'Disruptive, impulse-control and conduct disorders',
    'Personality disorders',
    'Sexual dysfunctions, gender dysphoria, paraphilic disorders',
    'Medication-induced movement disorders and other conditions',
    'No psychiatric diagnosis / deferred'
  ],
  /* Rules checked on the summary (with source sections). */
  rules: {
    supervision: { text: 'At least one formal new-case supervision and one formal continuing-case supervision every month.', src: 's08/8.6' },
    mentoring: { text: 'At least one formal mentoring session every quarter.', src: 's08/8.5' },
    journal: { text: 'Journal club is held quarterly: appraise a recent, peer-reviewed landmark trial or high-impact study.', src: 's08/8.3' },
    grandRounds: { text: 'Pass the Grand Rounds presentation with at least 75%.', src: 's07/7.2' }
  },
  /* 8.6 Clinical Supervision Notes format. */
  supKinds: ['New case', 'Continuing case'],
  supFormats: ['Individual', 'Group'],
  /* 8.3.4: the structured appraisal must assess these. */
  appraisal: [
    { k: 'design', t: 'Study design', hint: 'Is the design right for the question? Randomisation, blinding, comparison group.' },
    { k: 'sample', t: 'Sample size', hint: 'How many, power calculation, drop-outs and follow-up.' },
    { k: 'bias', t: 'Biases', hint: 'Selection, performance, detection, attrition, reporting; conflicts of interest.' },
    { k: 'stats', t: 'Statistical validity', hint: 'Primary outcome, effect size and confidence intervals, intention-to-treat, multiple comparisons.' },
    { k: 'local', t: 'Clinical applicability to our local patients', hint: 'Would the results hold for MMWGH patients: setting, resources, culture, cost, availability of the drug or therapy.' }
  ],
  designs: ['Randomised controlled trial', 'Systematic review / meta-analysis', 'Cohort study', 'Case-control study', 'Cross-sectional study', 'Diagnostic accuracy study', 'Qualitative study', 'Other'],
  verdicts: ['Practice-changing', 'Useful with caution', 'Not applicable to our setting', 'Not valid'],
  /* Presentations (8.3) and the evaluation forms that go with them (Appendix III). */
  talks: [
    { k: 'gr', t: 'Grand Rounds', form: 'a03-5', src: 's08/8.3' },
    { k: 'cc', t: 'Case conference', form: 'a03-5', src: 's08/8.3' },
    { k: 'cp', t: 'Case presentation', form: 'a03-6', src: 's07/7.2' },
    { k: 'did', t: 'Didactics (as presenter)', form: 'a03-7', src: 's08/8.3' },
    { k: 'res', t: 'Research presentation', form: 'a03-10', src: 's07/7.3' },
    { k: 'pmh', t: 'mhGAP / public mental health talk', form: '', src: 's08/8.4' },
    { k: 'peer', t: 'Peer teaching (senior to junior)', form: '', src: 's08/8.3' }
  ],
  mentorKinds: ['Individual', 'Group (batch)']
};
