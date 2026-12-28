import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { education, experiences, organisationName, period, teaching } from '../../data/career'
import { usePortfolio } from '../../app/i18n'
import { OrganisationMark, Technologies } from './Brand'

const timelines = { education, experiences, teaching }

export function Timeline({ kind }: { kind: keyof typeof timelines }) {
  const { language } = usePortfolio()
  return (
    <div className="timeline">
      {timelines[kind].map(item => (
        <article className="timeline-item" key={item.org + item.start}>
          <div className="timeline-meta">
            <OrganisationMark org={item.org} />
            <span>{period(item, language)}</span>
          </div>
          <div className="min-w-0">
            <h2>{item.title[language]}</h2>
            <strong>{organisationName(item.org, language)}</strong>
            <p>{item.description[language]}</p>
            {item.stack.length > 0 && <div className="mt-f13"><Technologies items={item.stack} /></div>}
            {kind === 'experiences' && item.project && (
              <Link className="text-link mt-f5" to={'/projects?category=' + item.project.category + '&q=' + encodeURIComponent(item.project.title[language])}>
                {item.project.title[language]} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
