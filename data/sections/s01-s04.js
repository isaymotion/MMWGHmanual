/* Sections 1–4 of the MMWGH PPMH-RTP Manual 2026 (pages 3–17 of the printed manual).
   Block types: {h,t} subsection heading · {p} paragraph (**bold** allowed) · {ul:[..]} · {table:{head,rows},cap}
   {fig,cap} public image · {pfig,cap} image kept in the private data file · {cards:[{t,b}]} · {org:{title,groups}}
   {note} small print. */
(function (M) {

M.s01 = { page: 3, blocks: [
  { p: 'This manual undergoes formal review annually by the Residency Training Unit. Interim revisions may be implemented as required by institutional policy changes, specialty board requirements, or accreditation standards. All revisions require documented review and approval by the Training Officer and the Designated Institutional Official where applicable.' },
  { table: {
      head: ['Version', 'Date', 'Section(s) revised', 'Description of revision', 'Initiated by', 'Reviewed by', 'Approved by', 'Effective date'],
      rows: [
        ['1', '2021-01-01', 'All', 'Initial formal release of the manual for the newly established Psychiatry and Public Mental Health Residency Training Program.', 'Residency Training Unit', 'Training Officer', 'Medical Center Chief', '2021-01-01'],
        ['2', '2023-01-15', 'Curriculum; Statistical Data', 'Integration of the New Curriculum Map initiated in Q2 2022; updates to hospital inpatient/outpatient census and mortality statistics.', 'Residency Training Unit', 'Training Officer', 'Medical Center Chief', '2023-02-01'],
        ['3', '2025-01-10', 'Faculty; Rotations; History', 'Major updates aligning with the 2024 PPA 3-year accreditation; expansion of the faculty/resident roster and reflection of the Training Officer leadership transition.', 'Residency Training Unit', 'Training Officer', 'Medical Center Chief', '2025-02-01'],
        ['4', '2026-04-01', 'All (Comprehensive Overhaul)', 'Complete structural realignment for institutional re-accreditation. Integration of CHED/SBPP PLOs and WPA objectives; addition of AI, Telepsychiatry, and formal Resident Wellness policies; updated Graduate Outcomes.', 'Residency Training Unit', 'Training Officer', 'Medical Center Chief', '2026-08-31']
      ] }, cap: 'Revision history of the manual' }
]};

M.s02 = { page: 4, blocks: [
  { fig: 'img/fig01.jpg', cap: 'Figure 1. Photo of the ruins of Lazareto de Mariveles, a 19th-century maritime quarantine station established in 1882 by the Spanish colonial government in Mariveles, Bataan. (Image © Melvin Valencia. Reprinted from Bataan Weather Page [Facebook page], 2016).' },
  { h: '2.1', t: 'Mariveles Mental Wellness and General Hospital: A Journey of Transformation from Quarantine Facility to a Mental Wellness Hospital' },
  { p: 'Established in the 1850s by the Spanish colonial government, the Lazareto de Mariveles served as a maritime quarantine station at the mouth of Manila Bay. It functioned to isolate infectious diseases such as cholera, typhoid, and leprosy, strategically protecting the capital from potential epidemics.' },
  { p: 'Following the American occupation in 1902, the facility was repurposed into the first official Quarantine Station in the Philippines, designated as the Mariveles Quarantine Station. Operations were suspended during the Japanese occupation in 1942 when the facility was reduced to ruins during World War II.' },
  { p: 'Post-war rehabilitation was facilitated by the United States Armed Forces in the Far East (USAFFE) under the Philippine Rehabilitation Act of 1946. In 1955, the Bureau of Quarantine transferred 3.8 hectares of the property to establish the National Mental Hospital Extension Service (NMHES). This relocation utilized the existing structures and the tranquil coastal environment of Mariveles to alleviate severe patient congestion at the National Mental Hospital in Mandaluyong. The NMHES welcomed its first batch of patients and support staff on July 26, 1955.' },
  { fig: 'img/fig02.jpg', cap: 'Figure 2. National Mental Hospital Extension Service, 1955. In July 1955, a branch of the National Mental Hospital (now the National Center for Mental Health) was established at the former Lazareto de Mariveles quarantine station in Bataan to ease congestion at the main hospital. Adapted from Mariveles My Home Town [Facebook page], 2016.' },
  { p: 'Operational challenges, including geographic distance and logistical costs, led to the temporary closure of the NMHES in 1960. The facility reopened in December 1963 under the administration of Dr. Lamberto Yraola. In 1978, the Ministry of Health regionalization plan separated the institution from the National Mental Hospital, placing it under the Regional Health Office in Pampanga as the Mariveles Mental Hospital (MMH), the dedicated psychiatric facility for Central Luzon.' },
  { p: 'In 1981, the facility was downgraded to a psychiatric ward, the Mariveles Mental Ward (MMW), under the Central Luzon General Hospital (now known as Jose B. Lingad Memorial Regional Hospital). It was subsequently transferred to the Bataan Provincial Health Office in 1988 under Dr. Rolando Banzon, and fully devolved to the Provincial Government of Bataan in 1993 pursuant to the Local Government Code (Republic Act No. 7160).' },
  { p: 'To address fiscal challenges and sustain regional mental health services, the MMW was renationalized in 1996 via Resolution No. 95-07. This mandate restored its role as the primary mental health provider for the seven provinces of Region III: Aurora, Bataan, Bulacan, Nueva Ecija, Pampanga, Tarlac, and Zambales, facilitating structural repairs and operational upgrades.' },
  { fig: 'img/fig03.jpg', cap: 'Figure 3. Mariveles Mental Hospital Administration building, 1997. The photograph depicts the facility located on P. Monroe St. Poblacion, Mariveles, Bataan. Adapted from Bataan Cultural Heritage [Facebook page], 2025.' },
  { p: 'Administrative supervision was temporarily transferred to the Bataan General Hospital in 2001. By 2008, the facility was officially licensed as a custodial care psychiatric facility and reverted to the name Mariveles Mental Hospital, functioning directly under the Department of Health – Center for Health Development III (DOH-CHD3) Regional Director Rio Magpantay, and subsequently under Director Leonita P. Gorgolon in 2013.' },
  { fig: 'img/fig04.jpg', cap: 'Figure 4. Mariveles Mental Hospital, Mariveles, Bataan, circa 2013. This image is featured on the homepage of the hospital\'s official website. Adapted from Mariveles Mental Wellness and General Hospital, 2026.' },
  { p: 'In 2014, MMH became the first mental health institution in the Philippines to achieve **ISO 9001:2008 certification**. This international standard provided a Quality Management System (QMS) framework to ensure the consistent fulfillment of regulatory requirements and continuous operational improvement, which was maintained through subsequent surveillance audits in 2015 and 2016.' },
  { p: 'The institution was awarded the **Red Orchid Hall of Fame** in 2015 for its strict implementation of a smoke-free environment. Concurrent infrastructure upgrades were executed through the Health Facilities Enhancement Program (HFEP) to improve patient care units and staff facilities.' },
  { p: 'Infrastructure expansion continued in 2016, targeting patient wards, outpatient units, and crisis intervention centers. The hospital was recognized as a best-performing agency by DOH Region III and transitioned its certification to **ISO 9001:2015** in August 2017. This updated standard emphasized risk-based operational thinking and top management accountability.' },
  { p: 'Administrative leadership transitioned through Dr. Alberto De Leon, who served as Officer-in-Charge from 2015 to November 2016, followed by Dr. Maria Lourdes L. Evangelista, who served as OIC before being formally appointed as Medical Center Chief II in July 2018.' },
  { fig: 'img/fig05.jpg', cap: 'Figure 5. Ushering the Mariveles Mental Wellness and General Hospital (MMWGH) from MMH. This image is featured on the homepage of the hospital\'s official website. Adapted from Mariveles Mental Wellness and General Hospital, 2026.' },
  { p: 'On April 12, 2019, **Republic Act No. 11288** was enacted, officially renaming the facility to the Mariveles Mental Wellness and General Hospital (MMWGH). The legislation authorized the expansion of the psychiatric bed capacity from 500 to 700 beds and mandated the integration of a 100-bed Level 1 General Hospital, fundamentally expanding the institution\'s healthcare mandate.' },
  { p: 'The transition to the name "Mariveles Mental Wellness and General Hospital" was a deliberate administrative strategy to destigmatize psychiatric care. By integrating "wellness" and "general hospital" into its public identity, the institution aimed to project comprehensive healthcare delivery, encouraging broader community utilization of its psychiatric and medical services.' },
  { p: 'In 2019, MMWGH initiated its enrollment in the **Performance Governance System (PGS)**, a strategic management framework utilized in the public sector to execute and measure long-term institutional reforms.' },
  { p: 'During the public revalida in November 2020, MMWGH presented its strategic positioning as an Advanced Comprehensive Center for Mental Health (ACCMH) and a prospective Level 2 general hospital. The institution was conferred the **Gold Trailblazer Award** in the "Initiation Stage" by the Institute for Solidarity in Asia (ISA), signifying exceptional strategy formulation and stakeholder alignment beyond the minimum compliance requirements.' },
  { p: 'During the COVID-19 pandemic, MMWGH adapted its operations by converting its Admissions and Crisis Intervention Unit (ACIU) into a 30-bed PhilHealth-accredited Community Isolation Unit (CIU). The hospital launched the Zero Kilometro Bataan COVID-19 Response, utilizing telepsychiatry to maintain mental health service delivery for patients and frontline health workers.' },
  { p: 'Following the pandemic, MMWGH progressed in the PGS pathway, earning another Gold Trailblazer Award and achieving "Compliant Status." This stage validated the successful transition from strategy design to operational execution and organizational alignment.' },
  { p: 'Under the administration of Medical Center Chief II Dr. Dennis Dayao Ordoña, MMWGH aligned its operations with the DOH 8-Point Agenda. Transitioning from a purely custodial psychiatric facility, the institution secured licensing as a Level 1 General Hospital. By April 2024, its Advanced Comprehensive Center for Mental Health achieved a **98.33% functionality rating** from the Health Facility Development Bureau.' },
  { p: 'On August 22, 2024, the National Historical Commission of the Philippines (NHCP) formally recognized the site\'s historical significance. A Level I National Historical Landmark marker for the "Pook ng Lazareto de Mariveles" was installed, preserving its heritage as a 19th-century quarantine station within a modern healthcare setting.' },
  { fig: 'img/fig06.jpg', cap: 'Figure 6. Unveiling of the Pook ng Lazareto de Mariveles historical marker, 2024. The National Historical Commission of the Philippines (NHCP) installed this Level I National Historical Landmark marker on August 22, 2024, in Mariveles, Bataan. Adapted from National Registry of Historic Sites & Structures in the Philippines, 2024. Image from the NHCP Photo Collection.' },
  { p: 'To expand service accessibility, MMWGH secured accreditation as a PhilHealth E-Konsulta Provider in 2023, delivering telemedicine to remote barangays and approximately 10,000 industrial workers in the Freeport Area of Bataan. In 2025, the hospital became the second institution nationally to receive PhilHealth accreditation for the specialized Outpatient Mental Health Package, extending care to over 7,800 patients.' },
  { p: 'Currently, MMWGH is engaged in sustained infrastructure development, clinical recruitment, and equipment procurement. The institution serves as a primary healthcare provider for Mariveles and a specialized mental health referral center for Region III and the neighboring Northern Luzon provinces. Reflecting this regional mandate, clinical data demonstrates substantial patient volume; the facility managed **859 inpatient admissions and 18,091 outpatient consultations in 2025**, followed by robust, continued utilization in the first semester of 2026 with 432 admissions and 11,476 outpatient visits.' },

  { h: '2.2', t: 'The MMWGH\'s Psychiatry & Public Mental Health Residency Training Program' },
  { lead: 'Cultivating Future LEADERS (Leaders, Educator, Advocate, Diagnostician, Expert, Researcher and Social Change Agent)' },
  { p: 'The Psychiatry and Public Mental Health Residency Training Program (PPMHRTP) was established in **February 2020** under the administration of Medical Center Chief II Dr. Maria Lourdes L. Evangelista and Training Officer Dr. Rodelen B. Paccial. The program commenced with a faculty of six consultants and an initial cohort of 8 (eight) residents.' },
  { p: 'Despite operational disruptions during the COVID-19 pandemic in 2020, the PPMHRTP maintained its training protocols. The program systematically advanced its accreditation status with the Specialty Board of Philippine Psychiatry (SBPP) Board of Accreditation, progressing from consecutive one-year accreditations in 2022 and 2023 to securing **full three-year accreditation** status upon compliance with all board requirements.' },
  { p: 'The integration of Public Mental Health distinguishes the PPMHRTP from standard general psychiatry residencies by expanding beyond individualized clinical management to emphasize systems-based practice, community mental health promotion, and the three levels of disease prevention. To fulfill this dual mandate, the curriculum structurally extends resident training beyond the hospital setting. Residents are systematically deployed to facilitate public health initiatives, providing educational programs on mental wellness, disease prevention, and stress management in local schools and workplaces.' },
  { pfig: 'fig08', cap: 'Figure 8. Psychiatry and Public Mental Health Residency Training Program in 2023. The photograph features the program\'s consultants and residents alongside the then Medical Center Chief II, Dr. Lourdes L. Evangelista (seated in the front row, fourth from the right), and the Medical Service Head, Dr. Zoraida Afable (seated in the front row, fourth from the left).' },
  { p: 'This comprehensive approach fulfills the Philippine Psychiatric Association\'s (PPA) intended learning outcomes—developing psychiatrists as **LEADERS** (Leaders, Educators, Advocates, Diagnosticians, Experts, Researchers, and Social Change Agents)—while successfully transitioning the framework to strictly align with the ten prescribed learning outcomes outlined in the Manual of Implementing Guidelines and Criteria for Accreditation of Psychiatry Residency Training Programs (PTRPs) in the Philippines.' },
  { p: 'As a flagship initiative, the residency program spearheaded the continuing rollout of the World Health Organization\'s **Mental Health Gap Action Programme (mhGAP)** in collaboration with the DOH-Central Luzon Center for Health Development (DOH-CLCHD). The PPMHRTP-DOH-CLCHD partnership ensures that at least one Municipal Health Officer and one Rural Health Unit (RHU) Nurse across all municipalities in Central Luzon receive formal mhGAP training and continuous clinical supervision.' },
  { p: 'This capacity-building program empowers RHU personnel to manage basic psychiatric cases at the municipal level. Furthermore, it establishes a bi-directional referral network, allowing complex cases to be escalated to MMWGH and stabilized patients to be reintegrated into the RHU for continuous, community-based care.' },
  { pfig: 'fig09', cap: 'Figure 9. Psychiatry and Public Mental Health Residency Training Program in 2024. The photograph features the program\'s members alongside the Medical Center Chief II, Dr. Dennis Dayao L. Ordoña (front row, center).' },
  { p: 'In 2025, Dr. Irene Carmelle S. Tan assumed the roles of Training Officer and Head of the Professional Education Training and Research Unit (PETRU). Under her administration, a formalized pre-residency training protocol was implemented to optimize resident selection and retention. The clinical faculty expanded to include seven full-time, one part-time, and two visiting psychiatry consultants—including four program alumni who joined as junior consultants—alongside four board-certified neurologists.' },
  { pfig: 'fig10', cap: 'Figure 10. Psychiatry and Public Mental Health Residency Training Program, 2026. The photograph features the program\'s consultants and residents alongside the Medical Center Chief II, Dr. Dennis Dayao L. Ordoña, and the Regional Director for the Department of Health - Central Luzon Center for Health Development (DOH-CLCHD), Dr. Corazon I. Flores (front row, center).' },
  { p: 'A culture of research and evidence-based practice is actively cultivated within the program. Supported by PETRU and Medical Center Chief Dr. Dennis Dayao Ordoña, residents are highly encouraged to present scholarly work at national and international platforms. Recent academic engagements demonstrating this commitment include the PPA Annual Case Report and Research Competitions, National Conference on HIV/AIDS and Sexually Transmitted Diseases, the World Psychiatric Association World Congress, the European Congress of Psychiatry, and the HKCPsych International Mental Health Congress.' },
  { p: 'Exemplifying this commitment, PPMH residents Dr. Johanna Lindsay Capili and Dr. Irah Camelia Preclaro participated in the Research Presentation Competition during the PPA\'s 52nd Annual Convention. Furthermore, Dr. Capili presented her study evaluating the Katatagan Plus resilience intervention among psychiatric nursing staff at the 24th World Congress of Psychotherapy in New York, USA. This study was subsequently showcased at the 122nd Annual Meeting of the Japanese Society of Psychiatry and Neurology in Yokohama, Japan, in 2026. At the same congress, Dr. Selina Fajutar presented a clinical case report detailing odor-related delusions in persistent depressive disorder.' },
  { p: 'To further align with global public mental health standards, program faculty and residents participated in a Community-Based Mental Health fellowship at the WHO Collaborating Center for Psychosocial Rehabilitation and Community Mental Health at Yongin Mental Hospital, South Korea, in the first quarter of 2026. This international collaboration directly informs the program\'s strategic development and clinical protocols.' },
  { p: 'MMWGH envisions a community where evidence-informed mental health care is seamlessly integrated into primary health services. The PPMHRTP is structured to produce community-oriented psychiatrists who deliver clinical excellence while executing primary, secondary, and tertiary prevention strategies for underserved populations across Central Luzon.' },
  { p: 'By 2030, the PPMHRTP aims to establish a scalable provincial mental health model. This framework intends to integrate mental health support into educational and occupational settings, standardizing psychiatric care delivery and significantly reducing systemic barriers to mental wellness across Northern and Central Luzon.' },
  { pfig: 'fig11', cap: 'Figure 11. Current roster of Psychiatry and Public Mental Health (PPMH) residents, June 2026. The photograph features the program\'s resident physicians alongside the Chief Resident, Dr. Vincent Balilla (front row, center).' }
]};

M.s03 = { page: 14, blocks: [
  { h: '3.1', t: 'Institutional Vision, Mission, and Core Values (MMWGH)' },
  { cards: [
    { t: 'Vision', b: 'Mariveles Mental Wellness and General Hospital is the premier client-oriented DOH hospital, providing safe, efficient, and quality services.' },
    { t: 'Mission', b: 'The institution is committed to delivering compassionate, safe, and high-quality healthcare in every encounter by preserving dignity, strengthening hope, and promoting holistic well-being for a healthier and more resilient community.' },
    { t: 'Strategic Positioning', b: 'Mariveles Mental Wellness and General Hospital as a paradigm of progress in mental health with a fully functional general hospital for Central and Northern Luzon by 2028.' },
    { t: 'Quality Policy', b: 'The Mariveles Mental Wellness and General Hospital is committed to providing affordable quality mental and medical health care with Fairness, Accountability, and Continuous Improvement. The institution ensures compliance with statutory and regulatory requirements, and pledges to continually improve its Quality Management System to exceed client satisfaction.' },
    { t: 'Core Values', b: '**Fairness · Accountability · Continuous Improvement**' }
  ] },
  { h: '3.2', t: 'Program Vision and Mission (PPMHRTP)' },
  { cards: [
    { t: 'Program Vision', b: 'The vision of the Psychiatry and Public Mental Health Residency Training Program (PPMHRTP) is to be the premier psychiatric residency training institution in Central and Northern Luzon, recognized for producing clinical leaders who advance both institutional and community-based mental wellness. The program aspires to bridge the gap between specialized hospital care and decentralized public health initiatives by embedding its trainees in collaborative, context-sensitive care models. Ultimately, the program seeks to transform the delivery of mental health services by empowering psychiatrists who are not only diagnosticians and clinicians but also dedicated advocates and researchers committed to scalable, sustainable healthcare reforms.' },
    { t: 'Program Mission', b: 'The mission of the Psychiatry and Public Mental Health Residency Training Program (PPMHRTP) is to cultivate highly competent, ethical, and socially accountable psychiatrists equipped to deliver comprehensive mental health care across diverse clinical and community settings. The program emphasizes the integration of evidence-based clinical practice with context-specific healthcare methodologies, ensuring that residents are adept in navigating both acute psychiatric interventions and broad-scale public mental health systems. Through rigorous training, the program fosters expertise in transcultural psychiatry and community-based healthcare projects, preparing graduates to systematically address the complex psychosocial determinants of health within the Philippine healthcare landscape.' }
  ] },
  { h: '3.3', t: 'Program Vision and Strategic Alignment' },
  { p: 'The PPMHRTP is structurally aligned with the MMWGH 2028 strategic vision to function as a fully integrated mental health center and general hospital for Northern and Central Luzon. The program aims to develop competent, ethical, and community-oriented psychiatrists who integrate clinical excellence with prevention, health promotion, and service to underserved populations. By 2030, the residency program intends to establish a replicable provincial mental health model that integrates psychiatric support directly into educational and occupational settings, reducing stigma and optimizing community wellness.' }
]};

M.s04 = { page: 16, blocks: [
  { p: 'Organizational Chart of the Psychiatry and Public Mental Health Residency Training Program, as of July 15, 2026 (Form MMH-HRM-04-86-08).' },
  { org: { title: 'Line of authority', chain: true, people: [
    ['Edwin M. Mercado, MD, FPOA, MHA, MMSC', 'Secretary of Health'],
    ['Gloria J. Balboa, MD, MPH, MHA, CEO VI, CESO III', 'Department of Health Undersecretary'],
    ['Corazon I. Flores, MD, MPH, CESO III', 'Regional Director'],
    ['Dennis Dayao L. Ordoña, MD', 'Medical Center Chief II'],
    ['Ruby Lynda T. Reyes, MD, MHM, MBA', 'OIC-Chief Medical Professional Staff II'],
    ['Joeffrey L. Cruzada, MD, FPPA', 'Head, Advanced Comprehensive Center for Mental Health'],
    ['Irene Carmelle S. Tan, MD, FPPA', 'Training Officer, Psychiatry and Public Mental Health Residency']
  ] } },
  { org: { title: 'Administrative support (to the Training Officer)', people: [
    ['Jackie A. Tamayao, RPm', 'Administrative Assistant I'],
    ['Maria Vivienne Allen A. Pareño, RPm', 'Administrative Assistant I']
  ] } },
  { org: { title: 'Psychiatry consultants', people: [
    ['Kristina Ruth B. Lindain, MD, FPPA', 'Medical Specialist IV · Head, Out Patient Psychiatry'],
    ['Maria Theresa Sarah C. Rivera, MD, MHM, MBA', 'Medical Specialist III · Head, Occupational Therapy Unit'],
    ['Robert Gerard O. Kelemen, MD, FPPA', 'Medical Specialist IV'],
    ['Jerry Sagabaen Jr., MD, FPASQUA', 'Medical Specialist II'],
    ['Heshvey Jos S. Concepcion, MD', 'Medical Officer IV'],
    ['Mel Vinci D. Cruz, MD', 'Medical Officer IV · Head, Psychological Services Unit'],
    ['Constantine L. Yu-Chua, MD, FPPA, FPSCAP', 'Visiting Consultant'],
    ['Jhun Robbie U. Galicia, MD, FPPA', 'Visiting Consultant']
  ] } },
  { org: { title: 'Neurology', people: [
    ['Kathrina Campos, MD, FPNA', 'Medical Specialist III · Neurology'],
    ['Patricia Anne Tayao-Mejia, MD, FPNA', 'Medical Specialist III · Head, Neurology Unit'],
    ['Roshan Krytal R. Ulpindo, MD', 'Medical Officer IV · Neurology'],
    ['Clinton R. Rabadon, MD, FPNA', 'Medical Officer IV · Neurology']
  ] } },
  { org: { title: 'Multidisciplinary team', people: [
    ['Maria Theresa Sarah C. Rivera, MD, MHM, MBA', 'Medical Specialist III · Head, Occupational Therapy Unit'],
    ['Mel Vinci D. Cruz, MD', 'Medical Officer IV · Head, Psychological Services Unit'],
    ['Roselyn N. Mararac, RSW', 'Social Welfare Officer IV · Head, Medical Social Work Unit'],
    ['Arlene A. Angeles, RN, MAN, CCTN', 'Chief Nurse · Head, Nursing Service']
  ] } },
  { callout: 'The resident part of this chart is updated to January 2027 (the printed chart is as of July 15, 2026): every resident moved up one year level, Dr. Andrei Jose M. Bargas is Chief Resident, and five first year residents joined.', title: 'Residents updated January 2027' },
  { org: { title: 'Residents', people: [
    ['Andrei Jose M. Bargas, MD', 'Chief Resident']
  ] } },
  { org: { title: '3rd year residents', people: [
    ['Miguel Enrico P. Teves, MD', '3rd Year Resident'],
    ['Rey Vincent R. Triunfante, MD', '3rd Year Resident'],
    ['Avery A. De Leon, MD', '3rd Year Resident'],
    ['Romeo A. Abaya, Jr., MD', '3rd Year Resident'],
    ['Victoria Mae B. Gigante, MD', '3rd Year Resident'],
    ['Selina Faye M. Fajutar, MD', '3rd Year Resident'],
    ['Genesis C. Lagrimas, MD', '3rd Year Resident']
  ] } },
  { org: { title: '2nd year residents', people: [
    ['Erica Mae F. Jimenez, MD', '2nd Year Resident'],
    ['Alyssa A. Cajumban, MD', '2nd Year Resident'],
    ['Joseph Aldrin H. Reyes, MD', '2nd Year Resident']
  ] } },
  { org: { title: '1st year residents', people: [
    ['Regina Catherine C. David, MD', '1st Year Resident'],
    ['Roberto Antonio L. Manuel, MD', '1st Year Resident'],
    ['Ma. Isabella P. Navarro, MD', '1st Year Resident'],
    ['Jessika Blanka C. Ocampo, MD', '1st Year Resident'],
    ['Patricia Llana P. Suson, MD', '1st Year Resident']
  ] } },
  { pfig: 'org1', cap: 'Organizational chart (page 1 of 3), as printed in the manual, with photographs.' },
  { pfig: 'org2', cap: 'Organizational chart (page 2 of 3), as printed in the manual, with photographs.' },
  { pfig: 'org3', cap: 'Organizational chart (page 3 of 3): residents as of July 15, 2026, as printed in the manual, with photographs.' }
]};

})(window.MANUAL = window.MANUAL || {});
