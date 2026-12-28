import { useDeferredValue } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpRight, RotateCcw, Search } from 'lucide-react'
import { categories, organisationName, period, projects } from '../data/career'
import { usePortfolio } from '../app/i18n'
import { Technologies } from '../features/content/Brand'

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export default function ProjectsPage() {
  const { language, copy } = usePortfolio()
  const [params, setParams] = useSearchParams()
  const query = params.get('q')?.slice(0, 200) ?? ''
  const deferredQuery = normalize(useDeferredValue(query))
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const selected = params.get('category')
  const category = selected && Object.hasOwn(categories, selected) ? selected : 'all'
  const filters = [['all', copy.all], ...Object.entries(categories).map(([id, name]) => [id, name[language]])]
  const visible = projects.filter(({ org, title, project, description, stack }) => {
    if (category !== 'all' && project.category !== category) return false
    if (!deferredQuery) return true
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
          <input type="search" maxLength={200} value={query} onChange={event => update('q', event.target.value)} placeholder={copy.search} />
        </label>
        <div>
          {filters.map(([id, label]) => (
            <button type="button" className={category === id ? 'filter-active' : ''} aria-pressed={category === id}
              onClick={() => update('category', id === 'all' ? '' : id)} key={id}>{label}</button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-f13 mt-f8 min-h-11">
        <p className="filter-status" role="status">
          {visible.length ? visible.length + ' / ' + projects.length + ' ' + copy.projects[0].toLowerCase() : copy.noResults}
        </p>
        {(query || selected) && (
          <button type="button" className="text-link" onClick={() => setParams({}, { replace: true })}>
            <RotateCcw size={15} aria-hidden="true" />{copy.reset}
          </button>
        )}
      </div>
      <div className="work-grid">
        {visible.map(item => (
          <article className="work-card flex flex-col" key={item.org + item.start}>
            <span>{categories[item.project.category][language]} · {period(item, language)}</span>
            <h2>{item.project.title[language]}</h2>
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
