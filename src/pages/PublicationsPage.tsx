import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { publications, midandro } from '../data/portfolio'
import { usePortfolioPreferences } from '../app/preferences'
import { SectionLayout } from '../features/content/SectionLayout'

export function PublicationsPage() {
  const { language } = usePortfolioPreferences()
  return (
    <SectionLayout section="publications">
      {copy => (
        <div className="publication-list">
          {publications.map(publication => (
            <article className="publication-card" key={publication.url}>
              <span>{publication.type[language]} · {publication.year}</span>
              <h3 lang="en">{publication.title}</h3>
              <p className="publication-authors">{publication.authors}</p>
              <strong>{publication.venue}</strong>
              <p>{publication.abstract[language]}</p>
              <div className="flex flex-wrap gap-x-f21 gap-y-f8">
                <a className="text-link" href={publication.url} target="_blank" rel="noreferrer">
                  {copy.viewPublication} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                {publication === midandro && <Link className="text-link" to="/research">{copy.research[0]}</Link>}
              </div>
            </article>
          ))}
        </div>
      )}
    </SectionLayout>
  )
}
