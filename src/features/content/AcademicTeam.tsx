import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePortfolioPreferences } from '../../app/preferences'
import { profile } from '../../data/portfolio'

export function AcademicTeam() {
  const { language } = usePortfolioPreferences()
  const { t } = useTranslation()
  return (
    <section className="academic-team" aria-label={t('content.supervision')}>
      <h3>{t('content.supervision')}</h3>
      <div className="academic-supervisors">
        {profile.supervisors.map(person => (
          <a key={person.url} href={person.url} target="_blank" rel="noreferrer">
            <strong>{person.name} <ArrowUpRight size={15} aria-hidden="true" /></strong>
            <small>{person.role[language]}</small>
          </a>
        ))}
      </div>
      <a className="text-link" href={profile.advisingUrl} target="_blank" rel="noreferrer">
        {t('content.advisingSource')} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  )
}
