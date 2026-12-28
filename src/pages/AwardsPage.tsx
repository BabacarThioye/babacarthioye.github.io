import { ArrowUpRight } from 'lucide-react'
import { profile } from '../data/portfolio'
import { usePortfolioPreferences } from '../app/preferences'
import { SectionLayout } from '../features/content/SectionLayout'
import { OrganisationMark } from '../features/content/Brand'

export function AwardsPage() {
  const { language } = usePortfolioPreferences()
  return (
    <SectionLayout section="awards">
      {copy => (
        <article className="recognition-card">
          <OrganisationMark org="snt" />
          <h3>{profile.programme}</h3>
          <p>{language === 'fr'
            ? 'SnT4Dev finance ma thèse sur la sécurité des applications de mobile money, menée en cotutelle entre l’Université du Luxembourg et l’ESP de l’Université Cheikh Anta Diop de Dakar.'
            : 'SnT4Dev supports my PhD on mobile money application security, jointly supervised by the University of Luxembourg and ESP at Cheikh Anta Diop University in Dakar.'}</p>
          <p>{copy.programmeContext}</p>
          <div className="flex flex-wrap gap-x-f21">
            <a className="text-link" href={profile.programmeUrl} target="_blank" rel="noreferrer">
              {profile.programme} · SnT <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a className="text-link" href={profile.programmeReport} target="_blank" rel="noreferrer">
              {copy.programmeReport} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </article>
      )}
    </SectionLayout>
  )
}
