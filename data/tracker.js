/* "My residency" tracker: what each year level must complete, taken from the manual (each item links to its source).
   Items: {id, t, src:'secId/sub', note?}. Ticks are stored per device under mrm:v1:track (by item id).
   Sources: §6.5 (courses), §7.2 (evaluation & promotion), §7.3 (graduation), §8.3 (core activities), §9.1–9.2 (rotations). */
window.RESIDENCY_TRACKER = {
  years: [
    {
      level: 1, label: 'First year', outcome: 'An Adept Clinician', expertise: 'Psychiatric Foundations', pmh: 'Tertiary Prevention',
      groups: [
        { title: 'Probationary period (first six months)', items: [
          { id: 'y1-prob-1', t: 'First bimester rating (RCEF, IPCR and viva voce)', src: 's07/7.2' },
          { id: 'y1-prob-2', t: 'Second bimester rating', src: 's07/7.2' },
          { id: 'y1-prob-3', t: 'Third bimester rating and the consultants’ viva voce decision', src: 's07/7.2' }
        ] },
        { title: 'Rotations', items: [
          { id: 'y1-rot-aciu', t: 'Acute Crisis Intervention Unit (ACIU) & Admitting (1-month blocks)', src: 's09/9.1' },
          { id: 'y1-rot-wards', t: 'Chronic Wards: Male/Female Wards, GND, Infirmary, Isolation (1-month blocks)', src: 's09/9.1' },
          { id: 'y1-rot-opu', t: 'Outpatient Unit (OPU) general rotation', src: 's09/9.1' },
          { id: 'y1-rot-er', t: 'Emergency Room rotation', src: 's06/6.5' }
        ] },
        { title: 'Courses', items: [
          { id: 'y1-c01', t: 'Introduction to Psychiatry and Ethics in Psychiatry', src: 's06/6.5' },
          { id: 'y1-c02', t: 'Psychiatric Evaluation', src: 's06/6.5' },
          { id: 'y1-c03', t: 'Normality and Human Development', src: 's06/6.5' },
          { id: 'y1-c04', t: 'Neuropsychiatry, Biological Psychiatry and Neurologic Evaluation', src: 's06/6.5' },
          { id: 'y1-c05', t: 'Psychotic Disorders', src: 's06/6.5' },
          { id: 'y1-c06', t: 'Mood Disorders', src: 's06/6.5' },
          { id: 'y1-c07', t: 'Anxiety Disorders', src: 's06/6.5' },
          { id: 'y1-c08', t: 'Psychiatric Emergencies', src: 's06/6.5' },
          { id: 'y1-c09', t: 'Theories of Personality & Psychodynamic Psychiatry', src: 's06/6.5' },
          { id: 'y1-c10', t: 'Introduction to Psychotherapy', src: 's06/6.5' },
          { id: 'y1-c11', t: 'Addiction Psychiatry', src: 's06/6.5' },
          { id: 'y1-c12', t: 'Special Courses: research and EBP, sex and gender, religion and spirituality, Filipino culture, ward management, pedagogy, case report', src: 's06/6.5' },
          { id: 'y1-c14', t: 'Public Mental Health (incl. Mental Health Act and mhGAP training)', src: 's06/6.5' }
        ] }
      ]
    },
    {
      level: 2, label: 'Second year', outcome: 'The Expert Clinician', expertise: 'Psychiatric Services', pmh: 'Secondary Prevention',
      groups: [
        { title: 'Rotations', items: [
          { id: 'y2-rot-neuro', t: 'Neurology (2 months)', src: 's09/9.2' },
          { id: 'y2-rot-cl', t: 'Consultation-Liaison Psychiatry (minimum of 3 months)', src: 's09/9.2' },
          { id: 'y2-rot-addict', t: 'Addiction Psychiatry (3 months)', src: 's09/9.2' },
          { id: 'y2-rot-foren', t: 'Forensic Psychiatry (whole year, concurrent)', src: 's09/9.2' },
          { id: 'y2-rot-opu', t: 'Outpatient Unit (OPU) general rotation', src: 's09/9.1' }
        ] },
        { title: 'Courses', items: [
          { id: 'y2-c01', t: 'Non-Psychotic Disorders', src: 's06/6.5' },
          { id: 'y2-c02', t: 'Behavioral Medicine', src: 's06/6.5' },
          { id: 'y2-c03', t: 'Neurology', src: 's06/6.5' },
          { id: 'y2-c04', t: 'Forensic Psychiatry', src: 's06/6.5' },
          { id: 'y2-c05', t: 'Consultation Psychiatry', src: 's06/6.5' },
          { id: 'y2-c06', t: 'Social-Community Psychiatry', src: 's06/6.5' },
          { id: 'y2-c07', t: 'Medical Toxicology', src: 's06/6.5' },
          { id: 'y2-c08', t: 'Child and Adolescent Psychiatry', src: 's06/6.5' },
          { id: 'y2-c09', t: 'Psychotherapy (psychodynamic, CBT, IPT, DBT, family)', src: 's06/6.5' },
          { id: 'y2-c10', t: 'Special Courses: outpatient management, pedagogy & andragogy, research', src: 's06/6.5' },
          { id: 'y2-c12', t: 'Public Mental Health (secondary prevention, mhGAP training of CHWs, Katatagan Plus)', src: 's06/6.5' }
        ] }
      ]
    },
    {
      level: 3, label: 'Third year', outcome: 'The Public Psychiatrist', expertise: 'Public Psychiatry', pmh: 'Primary Prevention',
      groups: [
        { title: 'Rotations', items: [
          { id: 'y3-rot-cap', t: 'Child and Adolescent Psychiatry (3 months)', src: 's09/9.2' },
          { id: 'y3-rot-geria', t: 'Geriatric Psychiatry (3 months)', src: 's09/9.2' },
          { id: 'y3-rot-scp', t: 'Public Mental Health / Social and Community Psychiatry (3 months)', src: 's09/9.2' },
          { id: 'y3-rot-lp', t: 'Public Mental Health / Liaison Psychiatry (3 months)', src: 's09/9.2' },
          { id: 'y3-rot-foren', t: 'Forensic Psychiatry (continued)', src: 's09/9.2' },
          { id: 'y3-rot-tox', t: 'Toxicology rotation', src: 's06/6.5' }
        ] },
        { title: 'Courses', items: [
          { id: 'y3-c01', t: 'Geriatric Psychiatry', src: 's06/6.5' },
          { id: 'y3-c02', t: 'Psychotherapy (group, couples)', src: 's06/6.5' },
          { id: 'y3-c03', t: 'Special Courses: administrative psychiatry (community, training), pedagogy & andragogy, research', src: 's06/6.5' },
          { id: 'y3-c04', t: 'Public Mental Health (legislation and policy, primary prevention, workplace and school mental health…)', src: 's06/6.5' }
        ] },
        { title: 'Graduation requirements', items: [
          { id: 'grad-rot', t: 'All clinical rotations done, including Child and Adolescent, Consultation-Liaison, Addiction, Forensic and Neurology', src: 's07/7.3' },
          { id: 'grad-admin', t: 'Administrative duties fulfilled: endorsements, census reports, charts', src: 's07/7.3' },
          { id: 'grad-research', t: 'Final research output presented', src: 's07/7.3' },
          { id: 'grad-case', t: 'At least one (1) clinical Case Report completed', src: 's07/7.3' },
          { id: 'grad-liaison', t: 'All Liaison program deliverables completed', src: 's07/7.3' },
          { id: 'grad-pmh', t: 'All Public Mental Health / Community deliverables completed', src: 's07/7.3' }
        ] }
      ]
    }
  ],
  /* Repeated every year (ticked per year level: ids get the year prefix in the app). */
  everyYear: { title: 'Every year: evaluations and academics', items: [
    { id: 'rcef-1', t: 'Residency Competency Evaluation Form (RCEF): first rating of the year', src: 's07/7.2' },
    { id: 'rcef-2', t: 'RCEF: second rating of the year', src: 's07/7.2' },
    { id: 'ipcr-1', t: 'IPCR passed: first six months', src: 's07/7.2' },
    { id: 'ipcr-2', t: 'IPCR passed: second six months', src: 's07/7.2' },
    { id: '360', t: '360-degree evaluation (annual)', src: 's07/7.2' },
    { id: 'written', t: 'Annual Comprehensive Written Examination (second Friday of November); written average ≥ 75%', src: 's07/7.2' },
    { id: 'oral', t: 'Oral Examination (October–November); score ≥ 75%', src: 's07/7.2' },
    { id: 'gr', t: 'Grand Rounds presentation passed (≥ 75%)', src: 's07/7.2' },
    { id: 'didactics', t: 'Didactics attendance at least 80% (weekly Thursday lectures)', src: 's08/8.3' },
    { id: 'kaplanbee', t: 'Annual Kaplan Quiz Bee (June): individual and group rounds', src: 's08/8.4' },
    { id: 'cases', t: 'Didactic modules and subspecialty case presentations', src: 's07/7.2' },
    { id: 'supervision', t: 'Clinical supervision sessions', src: 's07/7.2' },
    { id: 'research', t: 'Research milestone for the year (approved protocol / manuscript submission)', src: 's07/7.2' },
    { id: 'cumulative', t: 'Cumulative Residency Performance Record: overall rating ≥ 75%', src: 's07/7.2' }
  ] },
  /* Research tracker stages (statuses used in Appendix IV). */
  researchStages: [
    'Topic chosen (agenda area)', 'Proposal being written', 'Final editing before technical review', 'Technical review',
    'Ethics review', 'Approved by Ethics', 'Data gathering', 'Analysis and writing', 'Completed', 'Presented', 'Submitted for publication', 'Published'
  ],
  researchAreas: [
    'Psychiatric disorders and co-occurring conditions', 'Treatment and patient outcomes', 'Psychosocial care and family support',
    'Community mental health and access to care', 'Quality of care and residency training'
  ],
  researchKinds: ['Research study', 'Case report', 'Abstract / poster', 'Paper']
};
