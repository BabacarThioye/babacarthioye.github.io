import { lazy, type ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { headings } from '../app/locales/en'
import { preload } from '../lib/preload'
import { Award, BookOpen, BriefcaseBusiness, Contact, FlaskConical, FolderKanban, GraduationCap, Images, Microscope, PanelsTopLeft, UsersRound, Wrench } from 'lucide-react'

type Group = 'brand' | 'career' | 'connect'

function section<Id extends keyof typeof headings>(
  id: Id, icon: LucideIcon, load: () => Promise<{ default: ComponentType }>, group: Group = 'brand',
) {
  return { id, group, path: '/' + id, icon, preload: () => preload(load), Page: lazy(load) }
}

export const portfolioSections = [
  section('research', Microscope, () => import('../pages/ResearchPage')),
  section('projects', FolderKanban, () => import('../pages/ProjectsPage')),
  section('publications', BookOpen, () => import('../pages/PublicationsPage')),
  section('awards', Award, () => import('../pages/AwardsPage')),
  section('experiences', BriefcaseBusiness, () => import('../pages/ExperiencesPage'), 'career'),
  section('education', GraduationCap, () => import('../pages/EducationPage'), 'career'),
  section('teaching', PanelsTopLeft, () => import('../pages/TeachingPage'), 'career'),
  section('labs', FlaskConical, () => import('../pages/LabsPage'), 'career'),
  section('students', UsersRound, () => import('../pages/StudentsPage'), 'career'),
  section('gallery', Images, () => import('../pages/GalleryPage'), 'connect'),
  section('services', Wrench, () => import('../pages/ServicesPage'), 'connect'),
  section('contacts', Contact, () => import('../pages/ContactsPage'), 'connect'),
]
