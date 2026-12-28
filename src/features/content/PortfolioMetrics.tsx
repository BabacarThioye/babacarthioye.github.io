import { ArrowUpRight, BookOpen, FolderKanban, GraduationCap, UsersRound } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { Link } from 'react-router-dom'
import { projects, teaching } from '../../data/career'
import { profile, publications, supervisedStudents } from '../../data/portfolio'

export function PortfolioMetrics() {
  const { t, copy } = usePortfolio()
  const metrics = [
    { label: copy.projects[0], value: projects.length, icon: FolderKanban, to: '/projects' },
    { label: t('content.publicationsMetric', { count: publications.length }), value: publications.length, icon: BookOpen, to: '/publications' },
    { label: copy.teachingMetric, value: new Set(teaching.map(item => item.org)).size, icon: GraduationCap, to: '/teaching' },
    { label: copy.students[0], value: supervisedStudents.length, icon: UsersRound, to: '/students' },
  ].filter((metric) => metric.value > 0)

  return <section className="metrics-section" aria-label={copy.metricsTitle}>
    <div className="flex flex-wrap items-center gap-x-f21 gap-y-f5">
      <h2 className="me-auto">{copy.metricsTitle}</h2>
      {Object.entries(profile.academicProfiles).map(([label, url]) => url && (
        <a key={label} className="text-link" href={url} target="_blank" rel="noreferrer">
          {label} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      ))}
    </div>
    <div className="metrics-grid">
      {metrics.map(({ label, value, icon: Icon, to }) => <Link to={to} className="metric-card" key={label}>
        <Icon className="metric-icon" size={20} aria-hidden="true" />
        <strong>{value}</strong><span>{label}</span>
        <ArrowUpRight className="metric-arrow" size={16} aria-hidden="true" />
      </Link>)}
    </div>
  </section>
}
