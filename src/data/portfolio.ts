export type Status = 'In progress' | 'Selected work' | 'Open for collaboration'

export const profile = {
  email: 'babacar.thioye@uni.lu',
  phones: [
    { label: 'Luxembourg', number: '+352 621 397383', href: 'tel:+352621397383' },
    { label: 'Senegal', number: '+221 78 471 61 17', href: 'tel:+221784716117' },
  ],
  location: 'Luxembourg · Available remotely',
  institution: 'University of Luxembourg',
  institutionUrl: 'https://www.uni.lu/en/',
  centre: 'Interdisciplinary Centre for Security, Reliability and Trust (SnT)',
  centreUrl: 'https://www.uni.lu/snt-en/',
  programme: 'SnT4Dev',
  programmeUrl: 'https://www.uni.lu/snt-en/research-groups/trux/snt4dev/',
  partnerInstitution: 'École Supérieure Polytechnique (ESP), UCAD',
  partnerInstitutionUrl: 'https://esp.sn/',
  supervisors: [
    { name: 'Prof. Dr. Jacques Klein', role: 'Supervisor · SnT, University of Luxembourg', url: 'https://jacquesklein2302.github.io/' },
    { name: 'Prof. Gervais Mendy', role: 'Co-supervisor · ESP, Université Cheikh Anta Diop de Dakar', url: 'https://mysite.esp.sn/gervais-mendy/' },
  ],
  linkedInUrl: 'https://lu.linkedin.com/in/babacar-thioye',
}

export const researchAreas = [
  { fr: ['Sécurité du mobile money', 'Étude de la confiance, de la fraude, de l’authentification et de la résilience des services financiers numériques.'], en: ['Mobile money security', 'Understanding trust, fraud, authentication, and resilience in digital financial services.'] },
  { fr: ['Sécurité des applications mobiles', 'Analyse de la sécurité des applications Android et des mécanismes de protection contre les comportements malveillants.'], en: ['Mobile application security', 'Analysing Android application security and protection mechanisms against malicious behaviour.'] },
  { fr: ['Détection de la fraude', 'Analyse des schémas suspects et des signaux de risque dans les systèmes financiers.'], en: ['Fraud detection', 'Data-informed analysis of suspicious patterns and risk signals in financial systems.'] },
  { fr: ['LLM pour la sécurité', 'Évaluation d’applications utiles et robustes des modèles de langage en cybersécurité.'], en: ['LLMs for security', 'Evaluating useful, robust applications of language models in cybersecurity.'] },
  { fr: ['Identité & authentification', 'Étude des mécanismes qui concilient sécurité, confidentialité et facilité d’usage.'], en: ['Identity & authentication', 'Studying authentication mechanisms that balance security, privacy, and usability.'] },
] as const

export interface Project { title: string; description: string; category: string; stack: string[]; year: string; status: Status; sourceUrl?: string }
export const projects: Project[] = [
  {
    title: 'Mobile Money Application Security',
    description: 'Joint PhD research on analysing and preventing security threats affecting mobile money applications, grounded in the Senegalese digital-finance context.',
    category: 'Research',
    stack: ['Mobile security', 'Program analysis', 'Digital finance', 'SnT4Dev'],
    year: 'Ongoing',
    status: 'In progress',
    sourceUrl: 'https://jacquesklein2302.github.io/',
  },
]

export interface Publication { title: string; authors: string; venue: string; year: string; type: string; abstract: string; url: string }
export const publications: Publication[] = [
  {
    title: 'Mid@ndro: a Middleware Architecture for Malware Detection on Android',
    authors: 'Zakaria Sawadogo, Babacar Thioye, Ibrahima Gaye, Jean-Marie Dembélé, Gervais Mendy, Samuel Ouya',
    venue: 'IEEE CloudTech 2023',
    year: '2023',
    type: 'Conference paper',
    abstract: 'A middleware architecture that helps users understand Android application behaviour, permissions, and risks in order to support malware detection.',
    url: 'https://doi.org/10.1109/CloudTech58737.2023.10366106',
  },
]

export interface Recognition { title: string; institution: string; year: string; category: string; url: string }
export const awards: Recognition[] = [
  {
    title: 'SnT4Dev funding',
    institution: 'SnT & LuxDev · University of Luxembourg',
    year: '2025',
    category: 'PhD research support',
    url: 'https://www.uni.lu/snt-en/research-groups/trux/snt4dev/',
  },
]

/** Keep this value in sync with the public profile used as the citation source. */
export const researchMetrics = {
  citations: undefined as number | undefined,
}

export interface SupervisedStudent {
  name: string
  level: string
  topic: string
  period: string
  status: 'current' | 'completed'
}

// Only list students who have agreed to be named publicly.
export const supervisedStudents: SupervisedStudent[] = []

export const timeline = {
  experiences: [{ title: 'PhD Researcher — Mobile Money Application Security', org: 'SnT, University of Luxembourg · SnT4Dev', period: 'Current', description: 'Developing research on the analysis and prevention of security threats affecting mobile money applications, within the SnT4Dev programme.' }],
  education: [{ title: 'PhD in Software Security — Joint supervision', org: 'University of Luxembourg & École Supérieure Polytechnique (ESP), UCAD', period: 'Current', description: 'Doctoral research on the analysis and prevention of security threats to mobile money applications. Supervision: Prof. Dr. Jacques Klein (SnT) and Prof. Gervais Mendy (ESP).' }],
  teaching: [{ title: 'Teaching activities', org: 'To be added', period: 'Academic year', description: 'Add courses, level, teaching format, hours, and learning resources when available.' }],
}

export const services = [
  ['Software development', 'Design and implementation of reliable web applications and technical foundations.', ['Frontend development', 'REST APIs', 'Technical architecture']],
  ['Cybersecurity', 'Security-minded design, application review, and architecture discussions.', ['Secure development', 'Code review', 'Threat modelling']],
  ['Research collaboration', 'Applied research conversations at the intersection of security and digital financial services.', ['Research framing', 'Technical reports', 'Open collaboration']],
  ['Technical training', 'Practical workshops and mentoring around software engineering and secure systems.', ['Programming', 'Web development', 'Security awareness']],
] as const
