type LocalizedText = Record<'en' | 'fr', string>

export const profile = {
  email: 'babacar.thioye@uni.lu',
  phones: [
    { label: 'Luxembourg', number: '+352 621 397383', href: 'tel:+352621397383' },
    { label: 'Senegal', number: '+221 78 471 61 17', href: 'tel:+221784716117' },
  ],
  location: 'Luxembourg · Senegal',
  institution: 'University of Luxembourg',
  institutionUrl: 'https://www.uni.lu/en/',
  centre: 'Interdisciplinary Centre for Security, Reliability and Trust (SnT)',
  centreUrl: 'https://www.uni.lu/snt-en/',
  programme: 'SnT4Dev',
  programmeUrl: 'https://www.uni.lu/snt-en/research-groups/trux/snt4dev/',
  partnerInstitution: 'École Supérieure Polytechnique (ESP), UCAD',
  partnerInstitutionUrl: 'https://esp.sn/',
  supervisors: [
    { name: 'Prof. Dr. Jacques Klein', role: { en: 'Supervisor · SnT, University of Luxembourg', fr: 'Directeur de thèse · SnT, Université du Luxembourg' }, url: 'https://jacquesklein2302.github.io/' },
    { name: 'Prof. Gervais Mendy', role: { en: 'Co-supervisor · ESP, Cheikh Anta Diop University', fr: 'Co-encadreur · ESP, Université Cheikh Anta Diop' }, url: 'https://mysite.esp.sn/gervais-mendy/' },
  ],
  linkedInUrl: 'https://lu.linkedin.com/in/babacar-thioye',
}

export const researchAreas = [
  { fr: ['Sécurité des applications de mobile money', 'Analyse et prévention des menaces qui affectent les applications de paiement mobile et les services financiers numériques.'], en: ['Mobile money application security', 'Analysing and preventing threats that affect mobile payment applications and digital financial services.'] },
  { fr: ['Analyse de sécurité des applications mobiles', 'Étude des comportements, des permissions et des mécanismes de protection des applications Android.'], en: ['Mobile application security analysis', 'Studying Android application behaviour, permissions, and protection mechanisms.'] },
  { fr: ['Cybersécurité pour le développement numérique', 'Recherche appliquée à l’intersection de la cybersécurité, des services financiers numériques et des priorités de développement en Afrique de l’Ouest.'], en: ['Cybersecurity for digital development', 'Applied research at the intersection of cybersecurity, digital financial services, and development priorities in West Africa.'] },
] as const

export interface Project { title: LocalizedText; description: LocalizedText; category: LocalizedText; stack: string[]; year: LocalizedText; status: LocalizedText; sourceUrl?: string }
export const projects: Project[] = [
  {
    title: { en: 'Mobile Money Application Security', fr: 'Sécurité des applications de mobile money' },
    description: { en: 'Joint PhD research on analysing and preventing security threats affecting mobile money applications, grounded in the Senegalese digital-finance context.', fr: 'Recherche doctorale en cotutelle sur l’analyse et la prévention des menaces visant les applications de mobile money, ancrée dans le contexte sénégalais de la finance numérique.' },
    category: { en: 'Research', fr: 'Recherche' },
    stack: ['Mobile security', 'Program analysis', 'Digital finance', 'SnT4Dev'],
    year: { en: 'Ongoing', fr: 'En cours' },
    status: { en: 'In progress', fr: 'En cours' },
    sourceUrl: 'https://jacquesklein2302.github.io/',
  },
]

export interface Publication { title: string; authors: string; venue: string; year: string; type: LocalizedText; abstract: LocalizedText; url: string }
export const publications: Publication[] = [
  {
    title: 'Mid@ndro: a Middleware Architecture for Malware Detection on Android',
    authors: 'Zakaria Sawadogo, Babacar Thioye, Ibrahima Gaye, Jean-Marie Dembélé, Gervais Mendy, Samuel Ouya',
    venue: 'IEEE CloudTech 2023',
    year: '2023',
    type: { en: 'Conference paper', fr: 'Article de conférence' },
    abstract: { en: 'A middleware architecture that helps users understand Android application behaviour, permissions, and risks in order to support malware detection.', fr: 'Une architecture middleware qui aide à comprendre le comportement, les permissions et les risques des applications Android afin de soutenir la détection de logiciels malveillants.' },
    url: 'https://doi.org/10.1109/CloudTech58737.2023.10366106',
  },
]

export interface Recognition { title: LocalizedText; institution: string; year: string; category: LocalizedText; url: string }
export const awards: Recognition[] = [
  {
    title: { en: 'SnT4Dev doctoral funding', fr: 'Financement doctoral SnT4Dev' },
    institution: 'SnT & LuxDev · University of Luxembourg',
    year: '2025',
    category: { en: 'PhD research support', fr: 'Soutien à la recherche doctorale' },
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
  experiences: [{ title: { en: 'PhD Researcher — Mobile Money Application Security', fr: 'Doctorant — Sécurité des applications de mobile money' }, org: { en: 'SnT, University of Luxembourg · SnT4Dev', fr: 'SnT, Université du Luxembourg · SnT4Dev' }, period: { en: 'Current', fr: 'En cours' }, description: { en: 'Developing research on the analysis and prevention of security threats affecting mobile money applications within the SnT4Dev programme.', fr: 'Recherche sur l’analyse et la prévention des menaces affectant les applications de mobile money dans le cadre du programme SnT4Dev.' } }],
  education: [{ title: { en: 'PhD in Software Security — Joint supervision', fr: 'Doctorat en sécurité logicielle — Cotutelle' }, org: { en: 'University of Luxembourg & École Supérieure Polytechnique (ESP), UCAD', fr: 'Université du Luxembourg & École Supérieure Polytechnique (ESP), UCAD' }, period: { en: 'Current', fr: 'En cours' }, description: { en: 'Doctoral research on the analysis and prevention of threats to mobile money applications. Supervision: Prof. Dr. Jacques Klein (SnT) and Prof. Gervais Mendy (ESP).', fr: 'Recherche doctorale sur l’analyse et la prévention des menaces visant les applications de mobile money. Encadrement : Prof. Dr. Jacques Klein (SnT) et Prof. Gervais Mendy (ESP).' } }],
}

export const services = [
  { title: { en: 'Research collaboration', fr: 'Collaboration de recherche' }, description: { en: 'Conversations around applied cybersecurity, mobile money security, and digital financial services.', fr: 'Échanges autour de la cybersécurité appliquée, de la sécurité du mobile money et des services financiers numériques.' }, themes: { en: ['Research framing', 'Joint proposals', 'Research exchange'], fr: ['Cadrage de recherche', 'Projets conjoints', 'Échange scientifique'] } },
  { title: { en: 'Technical exchange', fr: 'Échange technique' }, description: { en: 'Discussion of software engineering and application-security questions within a clearly scoped context.', fr: 'Discussion de problématiques d’ingénierie logicielle et de sécurité applicative dans un cadre clairement défini.' }, themes: { en: ['Application security', 'Software quality', 'Technical architecture'], fr: ['Sécurité applicative', 'Qualité logicielle', 'Architecture technique'] } },
  { title: { en: 'Talks & workshops', fr: 'Interventions & ateliers' }, description: { en: 'Possible contributions on secure software, mobile applications, and digital-security awareness, subject to mutual agreement.', fr: 'Contributions possibles sur le logiciel sécurisé, les applications mobiles et la sensibilisation à la sécurité numérique, sur accord mutuel.' }, themes: { en: ['Secure development', 'Mobile security', 'Digital awareness'], fr: ['Développement sécurisé', 'Sécurité mobile', 'Sensibilisation numérique'] } },
] as const
