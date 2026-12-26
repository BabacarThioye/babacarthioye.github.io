import type { Language } from './types'

export const translations = {
  fr: {
    brand: 'Portfolio', sidebarDescription: 'Ingénierie logicielle · Cybersécurité', navigationLabel: 'Navigation principale', menuLabel: 'Ouvrir le menu', closeMenuLabel: 'Fermer le menu', languageLabel: 'Passer le site en anglais', themeLabel: 'Activer le mode sombre', lightThemeLabel: 'Activer le mode clair',
    overview: 'Vue d’ensemble', research: 'Recherche', projects: 'Projets', publications: 'Publications', teaching: 'Enseignement', students: 'Étudiants encadrés', services: 'Collaborations', awards: 'Financement', experiences: 'Expériences', education: 'Formation', contacts: 'Contacts',
    footer: 'Conçu avec soin.', notFound: 'Page introuvable', backToOverview: 'Retour à la vue d’ensemble', siteDescription: 'Babacar Thioye, doctorant au SnT. Sécurité du mobile money, détection de malwares Android et enseignement.',
    progress: { research: 'Préparation des axes de recherche', projects: 'Préparation des projets', publications: 'Préparation des publications', teaching: 'Préparation des contributions pédagogiques', students: 'Préparation des informations d’encadrement', services: 'Préparation des collaborations', awards: 'Présentation du financement', experiences: 'Préparation du parcours', education: 'Préparation de la formation', contacts: 'Préparation des coordonnées', booking: 'Préparation de la prise de rendez-vous' },
  },
  en: {
    brand: 'Portfolio', sidebarDescription: 'Software engineering · Cybersecurity', navigationLabel: 'Main navigation', menuLabel: 'Open menu', closeMenuLabel: 'Close menu', languageLabel: 'Switch the site to French', themeLabel: 'Enable dark mode', lightThemeLabel: 'Enable light mode',
    overview: 'Overview', research: 'Research', projects: 'Projects', publications: 'Publications', teaching: 'Teaching', students: 'Supervised students', services: 'Collaboration', awards: 'Funding', experiences: 'Experience', education: 'Education', contacts: 'Contact',
    footer: 'Made with care.', notFound: 'Page not found', backToOverview: 'Back to overview', siteDescription: 'Babacar Thioye, PhD researcher at SnT. Mobile money security, Android malware detection and teaching.',
    progress: { research: 'Preparing research areas', projects: 'Preparing projects', publications: 'Preparing publications', teaching: 'Preparing teaching contributions', students: 'Preparing supervision information', services: 'Preparing collaboration options', awards: 'Preparing funding details', experiences: 'Preparing experience', education: 'Preparing education', contacts: 'Preparing contact details', booking: 'Preparing booking' },
  },
} as const satisfies Record<Language, object>
