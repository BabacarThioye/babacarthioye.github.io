import { BookOpen, FolderKanban, Quote, GraduationCap, UsersRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { projects, teaching } from '../../data/career'
import { publications, supervisedStudents } from '../../data/portfolio'

export function PortfolioMetrics() {
  const { t } = useTranslation()
  const citations = publications.reduce((sum, item) => sum + (item.citations?.count ?? 0), 0)
  const metrics = [
    { label: t('content.projectsMetric'), value: projects.length, icon: FolderKanban, to: '/projects' },
    { label: t('content.publicationsMetric', { count: publications.length }), value: publications.length, icon: BookOpen, to: '/publications' },
    { label: t('content.citationCount', { count: citations }), value: citations, icon: Quote, to: '/publications' },
    { label: t('content.teachingMetric'), value: new Set(teaching.map(item => item.org)).size, icon: GraduationCap, to: '/teaching' },
    { label: t('content.studentsMetric'), value: supervisedStudents.length, icon: UsersRound, to: '/students' },
  ].filter((metric) => metric.value > 0)

  return <section className="metrics-section" aria-label={t('content.metricsTitle')}>
    <div className="metrics-section-heading"><p className="page-eyebrow">{t('content.activityLabel')}</p><h2>{t('content.metricsTitle')}</h2></div>
    <div className="metrics-grid">
      {metrics.map(({ label, value, icon: Icon, to }) => <Link to={to} className="metric-card" key={label}>
        <Icon size={20} aria-hidden="true" /><strong>{value}</strong><span>{label}</span>
      </Link>)}
    </div>
  </section>
}
