import { lazy, type ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Award, BookOpen, BriefcaseBusiness, Contact, FolderKanban, GraduationCap, Microscope, PanelsTopLeft, UsersRound, Wrench } from 'lucide-react'

function section<Id extends string>(id: Id, icon: LucideIcon, load: () => Promise<{ default: ComponentType }>) {
  return { id, path: '/' + id, icon, preload: load, Page: lazy(load) }
}

export const portfolioSections = [
  section('research', Microscope, () => import('../pages/ResearchPage')),
  section('projects', FolderKanban, () => import('../pages/ProjectsPage')),
  section('publications', BookOpen, () => import('../pages/PublicationsPage')),
  section('teaching', PanelsTopLeft, () => import('../pages/TeachingPage')),
  section('students', UsersRound, () => import('../pages/StudentsPage')),
  section('services', Wrench, () => import('../pages/ServicesPage')),
  section('awards', Award, () => import('../pages/AwardsPage')),
  section('experiences', BriefcaseBusiness, () => import('../pages/ExperiencesPage')),
  section('education', GraduationCap, () => import('../pages/EducationPage')),
  section('contacts', Contact, () => import('../pages/ContactsPage')),
]
