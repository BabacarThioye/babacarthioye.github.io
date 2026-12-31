import { ArrowUpRight } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { profile } from '../../data/portfolio'

export function AcademicTeam() {
  const { copy, language } = usePortfolio()
  return (
    <section className="academic-team" aria-label={copy.supervision}>
      <h3>{copy.supervision}</h3>
      <div className="academic-supervisors">
        {profile.supervisors.map(person => (
          <a key={person.url} href={person.url} target="_blank" rel="noreferrer">
            <strong>{person.name} <ArrowUpRight size={15} aria-hidden="true" /></strong>
            <small>{person.role[language]}</small>
          </a>
        ))}
      </div>
      <a className="text-link" href={profile.advisingUrl} target="_blank" rel="noreferrer">
        {copy.advisingSource} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  )
}
