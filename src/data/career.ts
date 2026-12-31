import type { Language, LocalizedText } from '../app/types'
import { profile, midandro } from './portfolio'

const text = (en: string, fr: string): LocalizedText => ({ en, fr })

export const organisations = {
  snt: text('SnT · University of Luxembourg', 'SnT · Université du Luxembourg'),
  givee: 'Givee',
  podplaytv: 'PodPlayTV',
  unchk: 'Université numérique Cheikh Hamidou Kane (UN-CHK)',
  msae: 'Mutuelle de Santé des Agents de l’État (MSAE)',
  ucao: 'UCAO · ISG',
  esp: profile.partnerInstitution,
  tc2i: 'TC2I',
  sydocom: 'sydocom.net',
  akila: 'myakila.com',
  lita: 'Laboratoire d’Informatique, de Télécommunications et Applications (LITA)',
  yikiri: 'Yikiri Digital Consulting',
  uadb: 'Université Alioune Diop de Bambey',
  mit: 'MIT University Dakar',
  firstAid: 'Croix-Rouge sénégalaise',
}

export type Organisation = keyof typeof organisations

export function organisationName(id: Organisation, language: Language) {
  const name = organisations[id]
  return typeof name === 'string' ? name : name[language]
}

export const categories = {
  research: text('Research', 'Recherche'),
  platforms: text('Platforms', 'Plateformes'),
  software: text('Software', 'Logiciel'),
  web: text('Web', 'Web'),
}

type Period = { start: string; end?: string } | { start: null; end?: never }

export type Entry = Period & {
  org: Organisation
  title: LocalizedText
  description: LocalizedText
  stack: string[]
  teaching?: boolean
  project?: {
    title: LocalizedText
    category: keyof typeof categories
    url?: string
    featured?: { objective: LocalizedText; status: LocalizedText; context: string; to: '/research' | '/publications' }
  }
}

const periodLabels = { current: text('Current', 'En cours'), present: text('present', 'aujourd’hui') }
const periodFormats: Partial<Record<Language, Intl.DateTimeFormat>> = {}

export function period({ start, end }: Entry, language: Language) {
  if (start === null) return periodLabels.current[language]
  const formatter = periodFormats[language] ??= new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric', timeZone: 'UTC' })
  const format = (month: string) => formatter.format(new Date(month + '-01T00:00:00Z'))
  return format(start) + ' – ' + (end ? format(end) : periodLabels.present[language])
}

const lecturer = text('Part-time lecturer', 'Enseignant vacataire')
const freelance = text('Freelance developer', 'Développeur indépendant')
const phdStart = profile.phdStart

function platformCTO(org: 'givee' | 'podplaytv'): Entry {
  const name = organisations[org]
  return {
    org,
    start: null,
    title: text('Chief Technology Officer (CTO)', 'Directeur technique (CTO)'),
    description: text(
      `I lead development of the ${name} platform.`,
      `Je pilote le développement de la plateforme ${name}.`,
    ),
    stack: [],
    project: { category: 'platforms', title: text(name, name) },
  }
}

export const experiences: Entry[] = [
  {
    org: 'snt', start: phdStart,
    title: text('PhD researcher in cybersecurity', 'Doctorant en cybersécurité'),
    description: text(
      'I study threats to mobile money applications and how to prevent them. My research is part of SnT4Dev, in partnership with ESP at Cheikh Anta Diop University in Dakar.',
      'J’étudie les menaces qui visent les applications de mobile money et les moyens de les prévenir. Ces travaux s’inscrivent dans le programme SnT4Dev, en cotutelle avec l’ESP de l’Université Cheikh Anta Diop de Dakar.',
    ),
    stack: [],
    project: {
      title: text('Mobile money application security', 'Sécurité des applications de mobile money'),
      category: 'research', url: profile.programmeUrl,
      featured: {
        to: '/research', context: profile.programme,
        status: text('PhD in progress', 'Thèse en cours'),
        objective: text(
          'Identify threats to mobile money users and study how apps can prevent unauthorised transfers.',
          'Identifier les menaces qui pèsent sur les utilisateurs du mobile money et étudier comment les applications peuvent empêcher les transferts non autorisés.',
        ),
      },
    },
  },
  platformCTO('givee'),
  platformCTO('podplaytv'),
  {
    org: 'unchk', start: '2024-06', title: lecturer, teaching: true,
    description: text('I teach algorithms, C programming, XML and microservice architectures.', 'J’enseigne l’algorithmique, la programmation en C, le langage XML et les architectures à base de microservices.'),
    stack: ['C', 'XML'],
  },
  {
    org: 'msae', start: '2024-02',
    title: text('Developer and post-deployment IT support', 'Développeur et support informatique après déploiement'),
    description: text('I work on the Java backend and Angular interface, automate deployments to Sonatel Cloud and provide support after releases.', 'Je travaille sur le back-end Java et l’interface Angular. J’automatise les déploiements sur Sonatel Cloud et j’assure le support après la mise en production.'),
    stack: ['Java', 'WildFly', 'Angular', 'CI/CD', 'Sonatel Cloud'],
    project: { category: 'software', title: text('Cloud deployment and application support', 'Déploiement cloud et support applicatif') },
  },
  {
    org: 'esp', start: '2023-12', end: '2026-04', title: lecturer, teaching: true,
    description: text('I taught lectures and tutorials on data structures, sorting and searching in C for DUT, DST and first-year students in computing and telecommunications networks.', 'J’ai assuré les cours magistraux et les travaux dirigés sur les structures de données, le tri et la recherche en C pour les classes de DUT, DST et L1 en informatique et en télécommunications et réseaux.'),
    stack: ['C'],
  },
  {
    org: 'ucao', start: '2024-12', end: '2026-03', title: lecturer, teaching: true,
    description: text('I taught application security, static websites, front-end frameworks, backend development in Python and PostgreSQL administration.', 'J’ai enseigné la sécurité applicative, la création de sites statiques, les frameworks front-end, le développement back-end en Python et l’administration de PostgreSQL.'),
    stack: ['Angular', 'Vue.js', 'Python', 'PostgreSQL'],
  },
  {
    org: 'tc2i', start: '2024-10', end: '2024-11', title: freelance,
    description: text('I built an e-commerce site in Odoo and customised its payment flow.', 'J’ai développé une boutique en ligne sous Odoo et personnalisé le parcours de paiement.'),
    stack: ['Odoo'],
    project: { category: 'web', title: text('Online shop with custom checkout', 'Boutique en ligne et paiement personnalisé') },
  },
  {
    org: 'sydocom', start: '2024-07', end: '2024-09', title: freelance,
    description: text('I built a museum collection catalogue with custom content types, fields and shortcodes, and designed a responsive WordPress theme.', 'J’ai conçu un catalogue de collections muséales avec des types de contenus, des champs et des codes courts personnalisés, ainsi qu’un thème WordPress adaptatif.'),
    stack: ['WordPress', 'ACF', 'SEO'],
    project: { category: 'web', title: text('Museum collection documentation', 'Documentation des collections muséales') },
  },
  {
    org: 'akila', start: '2024-06', end: '2024-07', title: freelance,
    description: text('I integrated the TouchPay gateway and the MTarget SMS API to automate transaction processing.', 'J’ai intégré la passerelle de paiement TouchPay et l’API SMS de MTarget pour automatiser le traitement des transactions.'),
    stack: ['TouchPay', 'MTarget SMS'],
    project: { category: 'software', title: text('Payment and SMS integration', 'Intégration du paiement et des SMS') },
  },
  {
    org: 'lita', start: '2023-04', end: '2023-12',
    title: text('Master’s research internship', 'Stage de recherche de master'),
    description: text('I worked on middleware for Android malware detection using Flutter and AI. I co-authored the Mid@ndro paper published at IEEE CloudTech 2023.', 'J’ai travaillé sur un intergiciel de détection de logiciels malveillants sur Android avec Flutter et l’IA. J’ai cosigné l’article Mid@ndro publié à IEEE CloudTech 2023.'),
    stack: ['Android', 'Flutter'],
    project: {
      category: 'research', title: text('Mid@ndro · Android malware detection', 'Mid@ndro · Détection de logiciels malveillants sur Android'), url: midandro.url,
      featured: {
        to: '/publications', context: midandro.venue,
        status: text('Published', 'Article publié'),
        objective: text(
          'Help users spot potentially malicious Android apps by explaining their behaviour and the permissions they request.',
          'Aider les utilisateurs à repérer les applications Android potentiellement malveillantes en expliquant leur comportement et les permissions demandées.',
        ),
      },
    },
  },
  {
    org: 'msae', start: '2023-01', end: '2023-07',
    title: text('Developer and security auditor', 'Développeur et auditeur en sécurité'),
    description: text('I audited REST API security and contributed to the architecture migration of the mutual health insurer’s online portal.', 'J’ai audité la sécurité des API REST et participé à la migration de l’architecture du portail numérique de la mutuelle.'),
    stack: ['Java EE', 'Oracle', 'Angular', 'REST'],
    project: { category: 'software', title: text('Portal migration and API audit', 'Migration du portail et audit des API') },
  },
  {
    org: 'yikiri', start: '2022-07', end: '2022-09', title: freelance,
    description: text('I developed a media monitoring tool that collects and extracts news articles using Newspaper3k and Beautiful Soup.', 'J’ai développé un outil de veille médiatique qui collecte et extrait des articles de presse avec Newspaper3k et Beautiful Soup.'),
    stack: ['Python', 'Django', 'Beautiful Soup', 'Newspaper3k', 'Tailwind CSS'],
    project: { category: 'web', title: text('Media monitoring', 'Veille médiatique') },
  },
]

export const education: Entry[] = [
  {
    org: 'snt', start: phdStart,
    title: text('Joint PhD in cybersecurity', 'Doctorat en cybersécurité en cotutelle'),
    description: text('Mobile money application security under the joint supervision of Jacques Klein at SnT and Gervais Mendy at ESP, Cheikh Anta Diop University. Jordan Samhi advises me on my day-to-day research.', 'Sécurité des applications de mobile money sous la direction de Jacques Klein au SnT et de Gervais Mendy à l’ESP de l’Université Cheikh Anta Diop. Jordan Samhi assure mon suivi scientifique au quotidien.'),
    stack: [],
  },
  {
    org: 'uadb', start: '2020-06', end: '2023-10',
    title: text('Master’s in computer systems and networks', 'Master en systèmes et réseaux informatiques'),
    description: text('Distributed systems and databases, data analysis, artificial intelligence, information security, routing and web services.', 'Systèmes et bases de données distribués, analyse de données, intelligence artificielle, sécurité des systèmes d’information, routage et services web.'),
    stack: ['Django', 'Streamlit', 'Flask'],
  },
  {
    org: 'mit', start: '2019-12', end: '2020-07',
    title: text('Master’s coursework in computer science', 'Cursus de master en informatique'),
    description: text('Computer systems and software engineering, including virtualisation, cloud computing, mobile development, database administration and networking.', 'Parcours systèmes informatiques et génie logiciel, avec virtualisation, cloud, développement mobile, administration de bases de données et réseaux.'),
    stack: ['Python', 'CCNA 1', 'CCNA 2'],
  },
  {
    org: 'uadb', start: '2017-11', end: '2020-04',
    title: text('Bachelor’s in computer science', 'Licence en informatique'),
    description: text('I specialised in software development and Windows and Linux administration. For my final project, a classmate and I built a system for managing a rotating savings group.', 'Je me suis spécialisé en développement et en administration Windows et Linux. Pour mon mémoire de licence, j’ai conçu en binôme un système de gestion de tontine.'),
    stack: ['Windows', 'Linux'],
  },
  {
    org: 'firstAid', start: '2016-06', end: '2016-08',
    title: text('First aid training', 'Formation de secouriste polyvalent'),
    description: text('First aid, CPR, automated external defibrillation and firefighting basics.', 'Premiers secours, réanimation cardio-respiratoire, défibrillation automatisée externe et extinction des feux.'),
    stack: [],
  },
]

export const projects = experiences.flatMap(entry =>
  entry.project ? [{ ...entry, project: entry.project }] : [],
)

export const featuredResearch = projects.flatMap(({ project }) =>
  project.category === 'research' && project.featured ? [{ title: project.title, ...project.featured }] : [],
)
export const teaching = experiences.filter(entry => entry.teaching)
