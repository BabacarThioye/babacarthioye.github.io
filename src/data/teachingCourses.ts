import type { Language } from '../app/types'

export type CourseLevel = 'Foundational' | 'Intermediate' | 'Mixed'
export type CourseArea = 'Development' | 'Security' | 'Foundations'

export interface TeachingCourse {
  id: string
  area: CourseArea
  level: CourseLevel
  title: Record<Language, string>
  summary: Record<Language, string>
  modules: Record<Language, string[]>
  practical: Record<Language, string>
}

export const teachingCourses: TeachingCourse[] = [
  {
    id: 'backend-development',
    area: 'Development',
    level: 'Intermediate',
    title: {
      fr: 'Développement backend',
      en: 'Backend development',
    },
    summary: {
      fr: 'Concevoir des services web fiables, testables et sécurisés, de la modélisation des données à la mise en production.',
      en: 'Design reliable, testable, and secure web services, from data modelling through deployment.',
    },
    modules: {
      fr: [
        'Architecture serveur et conception d’API REST',
        'Modélisation, persistance et accès aux bases de données',
        'Authentification, autorisation et validation des entrées',
        'Tests, configuration et déploiement',
      ],
      en: [
        'Server architecture and REST API design',
        'Data modelling, persistence, and database access',
        'Authentication, authorization, and input validation',
        'Testing, configuration, and deployment',
      ],
    },
    practical: {
      fr: 'Réaliser une API documentée avec gestion des accès et tests automatisés.',
      en: 'Build a documented API with access controls and automated tests.',
    },
  },
  {
    id: 'application-security',
    area: 'Security',
    level: 'Intermediate',
    title: {
      fr: 'Sécurité des applications',
      en: 'Application security',
    },
    summary: {
      fr: 'Identifier les menaces courantes et intégrer des pratiques de développement sécurisé à chaque étape.',
      en: 'Identify common threats and integrate secure development practices throughout the software lifecycle.',
    },
    modules: {
      fr: [
        'Modélisation des menaces et principes de sécurité',
        'Vulnérabilités web courantes et risques OWASP',
        'Sessions, contrôle d’accès et protection des données',
        'Dépendances, tests de sécurité et remédiation',
      ],
      en: [
        'Threat modelling and core security principles',
        'Common web vulnerabilities and OWASP risks',
        'Sessions, access control, and data protection',
        'Dependencies, security testing, and remediation',
      ],
    },
    practical: {
      fr: 'Analyser une application de démonstration, prioriser les risques et proposer des correctifs.',
      en: 'Assess a sample application, prioritize risks, and propose mitigations.',
    },
  },
  {
    id: 'algorithms-data-structures',
    area: 'Foundations',
    level: 'Foundational',
    title: {
      fr: 'Algorithmes & structures de données',
      en: 'Algorithms & data structures',
    },
    summary: {
      fr: 'Choisir des représentations et des algorithmes adaptés, puis raisonner sur leur coût et leurs compromis.',
      en: 'Choose appropriate data representations and algorithms, then reason about their cost and trade-offs.',
    },
    modules: {
      fr: [
        'Complexité temporelle et spatiale',
        'Tableaux, listes, piles, files, ensembles et dictionnaires',
        'Récursivité, recherche et algorithmes de tri',
        'Introduction aux arbres et aux graphes',
      ],
      en: [
        'Time and space complexity',
        'Arrays, lists, stacks, queues, sets, and maps',
        'Recursion, searching, and sorting algorithms',
        'Introduction to trees and graphs',
      ],
    },
    practical: {
      fr: 'Implémenter des structures classiques et comparer leurs performances sur des cas concrets.',
      en: 'Implement classic data structures and compare their performance on practical examples.',
    },
  },
  {
    id: 'c-programming',
    area: 'Foundations',
    level: 'Foundational',
    title: {
      fr: 'Programmation en langage C',
      en: 'C programming',
    },
    summary: {
      fr: 'Comprendre les bases de la programmation système et la gestion explicite de la mémoire.',
      en: 'Learn systems programming fundamentals and explicit memory management.',
    },
    modules: {
      fr: [
        'Types, fonctions, conditions et boucles',
        'Tableaux, chaînes, structures et pointeurs',
        'Allocation dynamique et durée de vie de la mémoire',
        'Compilation, débogage et fichiers',
      ],
      en: [
        'Types, functions, conditionals, and loops',
        'Arrays, strings, structs, and pointers',
        'Dynamic allocation and memory lifetime',
        'Compilation, debugging, and file handling',
      ],
    },
    practical: {
      fr: 'Créer un programme en ligne de commande avec entrées contrôlées et gestion des erreurs.',
      en: 'Build a command-line program with validated input and error handling.',
    },
  },
  {
    id: 'frontend-development',
    area: 'Development',
    level: 'Foundational',
    title: {
      fr: 'Développement frontend',
      en: 'Frontend development',
    },
    summary: {
      fr: 'Créer des interfaces web accessibles, adaptatives et connectées à des services.',
      en: 'Build accessible, responsive web interfaces that connect to services.',
    },
    modules: {
      fr: [
        'HTML sémantique et accessibilité',
        'CSS, mise en page et adaptation mobile',
        'JavaScript, TypeScript et interactions',
        'Composants, état et appels API',
      ],
      en: [
        'Semantic HTML and accessibility',
        'CSS, layout, and responsive design',
        'JavaScript, TypeScript, and interactions',
        'Components, state, and API requests',
      ],
    },
    practical: {
      fr: 'Concevoir une interface responsive qui consomme une API et traite les états de chargement et d’erreur.',
      en: 'Create a responsive interface that consumes an API and handles loading and error states.',
    },
  },
  {
    id: 'python-programming',
    area: 'Development',
    level: 'Foundational',
    title: {
      fr: 'Programmation avec Python',
      en: 'Python programming',
    },
    summary: {
      fr: 'Acquérir les bases du langage et structurer de petits programmes réutilisables et testables.',
      en: 'Learn the language fundamentals and structure small, reusable, testable programs.',
    },
    modules: {
      fr: [
        'Types, collections, conditions et boucles',
        'Fonctions, modules et environnements virtuels',
        'Fichiers, exceptions et appels à des API',
        'Tests automatisés et débogage',
      ],
      en: [
        'Types, collections, conditionals, and loops',
        'Functions, modules, and virtual environments',
        'Files, exceptions, and API requests',
        'Automated testing and debugging',
      ],
    },
    practical: {
      fr: 'Développer un outil en ligne de commande pour automatiser une tâche ou analyser un jeu de données.',
      en: 'Develop a command-line tool to automate a task or analyze a dataset.',
    },
  },
  {
    id: 'databases-sql',
    area: 'Foundations',
    level: 'Foundational',
    title: {
      fr: 'Bases de données & SQL',
      en: 'Databases & SQL',
    },
    summary: {
      fr: 'Modéliser des données relationnelles et écrire des requêtes claires, fiables et performantes.',
      en: 'Model relational data and write clear, reliable, and efficient queries.',
    },
    modules: {
      fr: [
        'Entités, relations et schémas relationnels',
        'Requêtes SQL, jointures et agrégations',
        'Contraintes, transactions et intégrité des données',
        'Index et premières notions de performance',
      ],
      en: [
        'Entities, relationships, and relational schemas',
        'SQL queries, joins, and aggregations',
        'Constraints, transactions, and data integrity',
        'Indexes and performance fundamentals',
      ],
    },
    practical: {
      fr: 'Concevoir un schéma relationnel et répondre à des besoins métier avec des requêtes SQL.',
      en: 'Design a relational schema and answer practical requirements with SQL queries.',
    },
  },
  {
    id: 'software-testing',
    area: 'Development',
    level: 'Intermediate',
    title: {
      fr: 'Tests logiciels & qualité',
      en: 'Software testing & quality',
    },
    summary: {
      fr: 'Construire une stratégie de tests pragmatique pour améliorer la fiabilité et faciliter les évolutions.',
      en: 'Build a practical testing strategy that improves reliability and supports change.',
    },
    modules: {
      fr: [
        'Tests unitaires, intégration et bout en bout',
        'Isolation, données de test et cas limites',
        'Régressions, couverture et tests de sécurité',
        'Automatisation des vérifications dans un pipeline',
      ],
      en: [
        'Unit, integration, and end-to-end testing',
        'Isolation, test data, and edge cases',
        'Regression, coverage, and security testing',
        'Automating checks in a delivery pipeline',
      ],
    },
    practical: {
      fr: 'Élaborer une suite de tests pour une petite application et intégrer les vérifications à son cycle de livraison.',
      en: 'Create a test suite for a small application and integrate checks into its delivery workflow.',
    },
  },
]
