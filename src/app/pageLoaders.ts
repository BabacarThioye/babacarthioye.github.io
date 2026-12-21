export const pageLoaders = {
  research: () => import('../pages/ResearchPage').then(({ ResearchPage }) => ({ default: ResearchPage })),
  projects: () => import('../pages/ProjectsPage').then(({ ProjectsPage }) => ({ default: ProjectsPage })),
  publications: () => import('../pages/PublicationsPage').then(({ PublicationsPage }) => ({ default: PublicationsPage })),
  teaching: () => import('../pages/TeachingPage').then(({ TeachingPage }) => ({ default: TeachingPage })),
  students: () => import('../pages/StudentsPage').then(({ StudentsPage }) => ({ default: StudentsPage })),
  services: () => import('../pages/ServicesPage').then(({ ServicesPage }) => ({ default: ServicesPage })),
  awards: () => import('../pages/AwardsPage').then(({ AwardsPage }) => ({ default: AwardsPage })),
  experiences: () => import('../pages/ExperiencesPage').then(({ ExperiencesPage }) => ({ default: ExperiencesPage })),
  education: () => import('../pages/EducationPage').then(({ EducationPage }) => ({ default: EducationPage })),
  contacts: () => import('../pages/ContactsPage').then(({ ContactsPage }) => ({ default: ContactsPage })),
  booking: () => import('../features/booking/BookingPage').then(({ BookingPage }) => ({ default: BookingPage })),
} as const

const routeLoaders: Record<string, () => Promise<unknown>> = {
  '/research': pageLoaders.research,
  '/projects': pageLoaders.projects,
  '/publications': pageLoaders.publications,
  '/teaching': pageLoaders.teaching,
  '/students': pageLoaders.students,
  '/services': pageLoaders.services,
  '/awards': pageLoaders.awards,
  '/experiences': pageLoaders.experiences,
  '/education': pageLoaders.education,
  '/contacts': pageLoaders.contacts,
  '/booking': pageLoaders.booking,
}

export function preloadPage(path: string) { void routeLoaders[path]?.() }
