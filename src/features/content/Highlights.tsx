import { useState } from 'react'
import { ArrowRight, BookOpen, ChevronDown, GraduationCap, Presentation } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePortfolioPreferences } from '../../app/preferences'
import { midandro, profile } from '../../data/portfolio'
import { teaching } from '../../data/career'

const highlights = [
  { date: profile.phdStart, title: 'doctorate', section: 'research', icon: GraduationCap },
  { date: teaching.find(item => item.org === 'unchk')?.start, title: 'lecturer', section: 'teaching', icon: Presentation },
  { date: midandro.published.slice(0, 7), title: 'paper', section: 'publications', icon: BookOpen },
  { date: '2023', title: 'summer', section: 'teaching', icon: Presentation },
].filter(item => item.date)

export function Highlights() {
  const { t } = useTranslation()
  const { language } = usePortfolioPreferences()
  const [expanded, setExpanded] = useState(false)
  const formatter = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <section aria-labelledby="highlights-title">
      <h2 id="highlights-title">{t('content.milestones')}</h2>
      <ul className="highlight-list" id="highlights">
        {highlights.slice(0, expanded ? undefined : 3).map(({ date, title, section, icon: Icon }) => (
          <li key={title}>
            <Link to={'/' + section}>
              <Icon size={20} aria-hidden="true" />
              <time dateTime={date ?? undefined}>
                {date?.length === 7 ? formatter.format(new Date(date + '-01T00:00:00Z')) : date}
              </time>
              <span>{t('content.' + title)}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {highlights.length > 3 && (
        <button type="button" className="text-link mt-f8" aria-controls="highlights"
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {t(expanded ? 'content.fewer' : 'content.earlier')}
          <ChevronDown size={16} className={expanded ? 'rotate-180' : ''} aria-hidden="true" />
        </button>
      )}
    </section>
  )
}
