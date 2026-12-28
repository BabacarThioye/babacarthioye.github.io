import { useDeferredValue, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Search } from 'lucide-react'
import { categories, organisationName, period, projects } from '../../data/career'
import { usePortfolioPreferences } from '../../app/preferences'
import type { ContentCopy } from './pageCopy'
import { Technologies } from './Brand'

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function ProjectGallery({ copy }: { copy: ContentCopy }) {
  const { language } = usePortfolioPreferences()
  const [query, setQuery] = useState('')
  const deferredQuery = normalize(useDeferredValue(query))
  const [params, setParams] = useSearchParams()
  const selected = params.get('category')
  const category = selected && Object.hasOwn(categories, selected) ? selected : 'all'
  const filters = [['all', copy.all], ...Object.entries(categories).map(([id, name]) => [id, name[language]])]
  const visible = projects.filter(({ org, title, project, description, stack }) => {
    if (category !== 'all' && project.category !== category) return false
    const terms = [organisationName(org, language), ...Object.values(title), ...Object.values(project.title), ...Object.values(description), ...stack]
    const searchable = normalize(terms.join(' '))
    // Short role names such as CTO should not match the middle of “doctorant”.
    if (/^[a-z0-9]{2,3}$/.test(deferredQuery)) {
      return searchable.split(/[^a-z0-9]+/).some(word => word.startsWith(deferredQuery))
    }
    return searchable.includes(deferredQuery)
  })

  return (
    <>
      <div className="filter-bar">
        <label>
          <span className="sr-only">{copy.search}</span>
          <Search size={16} aria-hidden="true" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={copy.search} />
        </label>
        <div>
          {filters.map(([id, label]) => (
            <button type="button" className={category === id ? 'filter-active' : ''} aria-pressed={category === id}
              onClick={() => setParams(id === 'all' ? {} : { category: id }, { replace: true })} key={id}>{label}</button>
          ))}
        </div>
      </div>
      <p className="filter-status" aria-live="polite">
        {visible.length ? visible.length + ' / ' + projects.length + ' ' + copy.projectsMetric.toLowerCase() : copy.noResults}
      </p>
      <div className="work-grid">
        {visible.map(item => (
          <article className="work-card flex flex-col" key={item.org + item.start}>
            <span>{categories[item.project.category][language]} · {period(item, language)}</span>
            <h3>{item.project.title[language]}</h3>
            <strong className="mb-f13 text-sm text-(--ink-soft)">{item.project.category === 'platforms' ? item.title[language] : organisationName(item.org, language)}</strong>
            <p>{item.description[language]}</p>
            {(item.stack.length > 0 || item.project.url) && <footer className="mt-auto pt-f21">
              <Technologies items={item.stack} />
              {item.project.url && (
                <a className="text-link" href={item.project.url} target="_blank" rel="noreferrer">
                  {item.org === 'snt' ? 'SnT4Dev' : copy.viewPublication} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </footer>}
          </article>
        ))}
      </div>
    </>
  )
}
