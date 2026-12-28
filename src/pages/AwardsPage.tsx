import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { usePortfolio } from '../app/i18n'
import { OrganisationMark } from '../features/content/Brand'

export default function AwardsPage() {
  const { copy } = usePortfolio()
  return (
    <article className="recognition-card">
      <OrganisationMark org="snt" />
      <h2>{profile.programme}</h2>
      <p>{copy.fundingIntro}</p>
      <p>{copy.programmeContext}</p>
      <div className="flex flex-wrap gap-x-f21">
        <Link className="text-link" to="/research">{copy.research[0]}</Link>
        <a className="text-link" href={profile.programmeUrl} target="_blank" rel="noreferrer">
          {profile.programme} · SnT <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a className="text-link" href={profile.programmeReport} target="_blank" rel="noreferrer">
          {copy.programmeReport} <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}
