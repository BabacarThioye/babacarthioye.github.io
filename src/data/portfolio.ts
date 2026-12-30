import type { LocalizedText } from '../app/types.ts'

export const profile = {
  name: 'Babacar THIOYE',
  initials: 'BT',
  portrait: 'assets/img/babacar-thioye.png',
  email: 'babacar.thioye@uni.lu',
  phones: [
    { label: { en: 'Luxembourg', fr: 'Luxembourg' }, number: '+352 621 397 383' },
    { label: { en: 'Senegal', fr: 'Sénégal' }, number: '+221 78 471 61 17' },
  ],
  institutionUrl: 'https://www.uni.lu/en/',
  centre: 'Interdisciplinary Centre for Security, Reliability and Trust (SnT)',
  centreUrl: 'https://www.uni.lu/snt-en/',
  programme: 'SnT4Dev',
  phdStart: '2026-04',
  thesis: {
    en: 'Analysis and Prevention of Security Threats to Mobile Money Applications',
    fr: 'Analyse et prévention des menaces de sécurité visant les applications de mobile money',
  },
  programmeReport: 'https://luxdev.lu/fr/actualites/bilan-davancement-du-projet-snt4dev',
  advisingUrl: 'https://jordansamhi.com/pages/supervision.php#daily-advising',
  programmeUrl: 'https://www.uni.lu/snt-en/research-groups/trux/snt4dev/',
  partnerInstitution: 'École Supérieure Polytechnique (ESP), UCAD',
  partnerInstitutionUrl: 'https://esp.sn/',
  supervisors: [
    { name: 'Prof. Dr. Jacques Klein', role: { en: 'Supervisor · SnT, University of Luxembourg', fr: 'Directeur de thèse · SnT, Université du Luxembourg' }, url: 'https://jacquesklein2302.github.io/' },
    { name: 'Prof. Gervais Mendy', role: { en: 'Co-supervisor · ESP, Cheikh Anta Diop University', fr: 'Co-encadreur · ESP, Université Cheikh Anta Diop' }, url: 'https://mysite.esp.sn/gervais-mendy/' },
    {
      name: 'Dr. Jordan Samhi',
      role: { en: 'Day-to-day research advisor · SnT', fr: 'Suivi scientifique quotidien · SnT' },
      url: 'https://jordansamhi.com/',
    },
  ],
  githubUrl: 'https://github.com/babacarThioye',
  linkedInUrl: 'https://lu.linkedin.com/in/babacar-thioye',
  academicProfiles: { 'Google Scholar': '', ORCID: '' },
}

export const researchAreas = [
  { fr: ['Sécurité des applications de mobile money', 'Analyse et prévention des menaces qui affectent les applications de paiement mobile et les services financiers numériques.'], en: ['Mobile money application security', 'Analysing and preventing threats that affect mobile payment applications and digital financial services.'] },
  {
    en: ['Agentic AI and Mobile Money Security', 'How can an AI agent help with a mobile money transfer while keeping the sender in control of the recipient, amount and final approval?'],
    fr: ['IA agentique et sécurité du mobile money', 'Comment un agent d’IA peut-il aider à effectuer un transfert de mobile money tout en laissant à l’expéditeur le choix du destinataire, du montant et la validation finale ?'],
  },
  { fr: ['Analyse de sécurité des applications mobiles', 'Étude des comportements, des permissions et des mécanismes de protection des applications Android.'], en: ['Mobile application security analysis', 'Studying Android application behaviour, permissions, and protection mechanisms.'] },
  { fr: ['Cybersécurité pour le développement numérique', 'Recherche appliquée à l’intersection de la cybersécurité, des services financiers numériques et des priorités de développement en Afrique de l’Ouest.'], en: ['Cybersecurity for digital development', 'Applied research at the intersection of cybersecurity, digital financial services, and development priorities in West Africa.'] },
] as const

export interface Publication {
  title: string
  authors: string[]
  venue: string
  conference: string
  published: string
  location: LocalizedText
  pages: string
  type: LocalizedText
  abstract: LocalizedText
  url: string
  citations?: { count: number; indexed: string; source: string }
}

export const midandro: Publication = {
  title: 'Mid@ndro: a Middleware Architecture for Malware Detection on Android',
  authors: ['Zakaria SAWADOGO', 'Babacar THIOYE', 'Ibrahima GAYE', 'Jean-Marie DEMBELE', 'Gervais MENDY', 'Samuel OUYA'],
  venue: 'IEEE CloudTech 2023',
  conference: '2023 IEEE 6th International Conference on Cloud Computing and Artificial Intelligence: Technologies and Applications (CloudTech)',
  published: '2023-11-21',
  location: { en: 'Marrakech, Morocco', fr: 'Marrakech, Maroc' },
  pages: '1–5',
  // Crossref's is-referenced-by-count is an article-level snapshot.
  citations: {
    count: 1,
    indexed: '2026-10-24',
    source: 'https://api.crossref.org/works/10.1109/CloudTech58737.2023.10366106',
  },
  type: { en: 'Conference paper', fr: 'Article de conférence' },
  abstract: { en: 'A middleware architecture that helps users understand Android application behaviour, permissions, and risks in order to support malware detection.', fr: 'Une architecture middleware qui aide à comprendre le comportement, les permissions et les risques des applications Android afin de soutenir la détection de logiciels malveillants.' },
  url: 'https://doi.org/10.1109/CloudTech58737.2023.10366106',
}

export const publications = [midandro]

export interface SupervisedStudent {
  name: string
  level: string
  topic: string
  period: string
  status: 'current' | 'completed'
}

// Only list students who have agreed to be named publicly.
export const supervisedStudents: SupervisedStudent[] = []

export const services = [
  {
    topic: 'research',
    title: { en: 'Applied research', fr: 'Recherche appliquée' },
    description: {
      en: 'My research connects Android malware detection with the security of mobile financial services.',
      fr: 'Mes recherches relient la détection de logiciels malveillants sur Android à la sécurité des services financiers mobiles.',
    },
    themes: { en: ['Mobile money', 'Android app analysis', 'Digital finance in Senegal'], fr: ['Mobile money', 'Analyse d’applications Android', 'Finance numérique au Sénégal'] },
  },
  {
    topic: 'software',
    title: { en: 'Software engineering', fr: 'Ingénierie logicielle' },
    description: {
      en: 'My work on health and payment platforms covers API security, payment integration and deployment.',
      fr: 'Mes missions dans la santé et le paiement couvrent la sécurité des API, l’intégration des transactions et le déploiement.',
    },
    themes: { en: ['REST APIs', 'Payment gateways', 'CI/CD with Java and Angular'], fr: ['API REST', 'Passerelles de paiement', 'CI/CD avec Java et Angular'] },
  },
  {
    topic: 'teaching',
    title: { en: 'Teaching and workshops', fr: 'Cours et ateliers' },
    description: {
      en: 'I draw on my university courses and two cybersecurity summer schools to teach programming and application security.',
      fr: 'Je m’appuie sur mes cours universitaires et deux écoles d’été en cybersécurité pour enseigner la programmation et la sécurité applicative.',
    },
    themes: { en: ['Algorithms in C', 'Web development', 'OWASP API Security'], fr: ['Algorithmique en C', 'Développement web', 'OWASP API Security'] },
  },
] as const
