import { lazy } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { PortfolioLayout } from '../components/PortfolioLayout'
import { portfolioSections } from '../data/sections'
import { OverviewPage } from '../pages/OverviewPage'
import { usePortfolio } from './i18n'

const BookingPage = lazy(() => import('../features/booking/BookingPage'))

function NotFoundPage() {
  const { t } = usePortfolio()

  return (
    <section className="not-found-page">
      <p className="page-eyebrow">404</p>
      <h2>{t('notFound')}</h2>
      <Link className="primary-button" to="/">{t('backToOverview')}</Link>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<PortfolioLayout />}>
        <Route index element={<OverviewPage />} />
        {portfolioSections.map(({ path, Page }) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/overview" element={<Navigate to="/" replace />} />
        <Route path="/publication" element={<Navigate to="/publications" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
