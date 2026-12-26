import { education, experiences, organisationName, period, teaching } from '../../data/career'
import { usePortfolioPreferences } from '../../app/preferences'
import { OrganisationMark, Technologies } from './Brand'

const timelines = { education, experiences, teaching }

export function Timeline({ kind }: { kind: keyof typeof timelines }) {
  const { language } = usePortfolioPreferences()
  return (
    <div className="timeline">
      {timelines[kind].map(item => (
        <article className="timeline-item" key={item.org + item.start}>
          <div className="flex min-w-0 flex-wrap items-center gap-3 self-start text-sm text-(--ink-soft) lg:flex-col lg:items-start">
            <OrganisationMark org={item.org} />
            <span>{period(item, language)}</span>
          </div>
          <div className="min-w-0">
            <h3>{item.title[language]}</h3>
            <strong>{organisationName(item.org, language)}</strong>
            <p>{item.description[language]}</p>
            {item.stack.length > 0 && <div className="mt-4"><Technologies items={item.stack} /></div>}
          </div>
        </article>
      ))}
    </div>
  )
}
