import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, Link } from 'react-router-dom'
import { PortfolioLayout } from '../components/PortfolioLayout'
import { OverviewPage } from '../pages/OverviewPage'
import { useTranslation } from 'react-i18next'
import { PageSkeleton } from '../components/PageSkeleton'
import { pageLoaders } from './pageLoaders'

const ResearchPage = lazy(pageLoaders.research)
const ProjectsPage = lazy(pageLoaders.projects)
const PublicationsPage = lazy(pageLoaders.publications)
const TeachingPage = lazy(pageLoaders.teaching)
const ServicesPage = lazy(pageLoaders.services)
const AwardsPage = lazy(pageLoaders.awards)
const ExperiencesPage = lazy(pageLoaders.experiences)
const EducationPage = lazy(pageLoaders.education)
const ContactsPage = lazy(pageLoaders.contacts)
const StudentsPage = lazy(pageLoaders.students)
const BookingPage = lazy(pageLoaders.booking)

function RouteSkeleton({ label }: { label: string }) { return <PageSkeleton label={label} /> }

function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <section className="not-found-page">
      <p className="page-eyebrow">404</p>
      <h2>{t('notFound')}</h2>
      <Link className="primary-button" to="/">{t('backToOverview')}</Link>
    </section>
  )
}

function PortfolioRoutes() {
  const { t } = useTranslation()
  return (
    <Routes>
      <Route element={<PortfolioLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="/overview" element={<Navigate to="/" replace />} />
        <Route path="/research" element={<Suspense fallback={<RouteSkeleton label={t('progress.research')} />}><ResearchPage /></Suspense>} />
        <Route path="/projects" element={<Suspense fallback={<RouteSkeleton label={t('progress.projects')} />}><ProjectsPage /></Suspense>} />
        <Route path="/publications" element={<Suspense fallback={<RouteSkeleton label={t('progress.publications')} />}><PublicationsPage /></Suspense>} />
        <Route path="/teaching" element={<Suspense fallback={<RouteSkeleton label={t('progress.teaching')} />}><TeachingPage /></Suspense>} />
        <Route path="/students" element={<Suspense fallback={<RouteSkeleton label={t('progress.students')} />}><StudentsPage /></Suspense>} />
        <Route path="/services" element={<Suspense fallback={<RouteSkeleton label={t('progress.services')} />}><ServicesPage /></Suspense>} />
        <Route path="/awards" element={<Suspense fallback={<RouteSkeleton label={t('progress.awards')} />}><AwardsPage /></Suspense>} />
        <Route path="/experiences" element={<Suspense fallback={<RouteSkeleton label={t('progress.experiences')} />}><ExperiencesPage /></Suspense>} />
        <Route path="/education" element={<Suspense fallback={<RouteSkeleton label={t('progress.education')} />}><EducationPage /></Suspense>} />
        <Route path="/contacts" element={<Suspense fallback={<RouteSkeleton label={t('progress.contacts')} />}><ContactsPage /></Suspense>} />
        <Route path="/publication" element={<Navigate to="/publications" replace />} />
        <Route path="/booking" element={<Suspense fallback={<RouteSkeleton label={t('progress.booking')} />}><BookingPage /></Suspense>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default PortfolioRoutes
