import { lazy, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Braces, CheckCircle2, CodeXml, Search, ShieldCheck } from 'lucide-react'
import { usePortfolio } from '../app/i18n'
import { preference } from '../app/preferences'
import { preload } from '../lib/preload'
import { exercises, levels, topics } from '../features/labs/catalog'
import { labsCopy } from '../features/labs/copy'
import { normalizeSearch, useFilters } from '../app/useFilters'
import '../styles/labs.css'

const loadWorkspace = () => import('../features/labs/Workspace')
const loadEspLab = () => import('../features/labs/esp/EspLab')
const Workspace = lazy(loadWorkspace)
const EspLab = lazy(loadEspLab)
const prepareWorkspace = () => preload(loadWorkspace)
const prepareEspLab = () => preload(loadEspLab)

export default function LabsPage() {
  const { language, copy } = usePortfolio()
  const t = labsCopy[language]
  const { params, search, term, query, update, reset } = useFilters()
  const esp = params.get('lab') === 'esp'
  const id = esp ? null : params.get('exercise')
  const current = exercises.find(item => item.id === id)
  const [solved, setSolved] = useState(() => exercises.filter(item => preference(`labs-solved-${item.id}`) === '1').map(item => item.id))
  const container = useRef<HTMLDivElement>(null)
  const active = esp ? 'esp' : id
  const previous = useRef(active)
  useEffect(() => {
    if (previous.current === active) return
    previous.current = active
    container.current?.focus({ preventScroll: true })
    container.current?.scrollIntoView({ behavior: 'instant' })
  }, [active])

  const topic = params.get('topic') ?? ''
  const difficulty = params.get('level') ?? ''
  const visible = exercises.filter(item =>
    (!topic || topic === item.topic) && (!difficulty || difficulty === item.difficulty) &&
    (!term || normalizeSearch(Object.values(item.title).join(' ')).includes(term)),
  )
  const next = visible[visible.findIndex(item => item.id === current?.id) + 1]
  function complete() {
    if (!current || solved.includes(current.id)) return
    preference(`labs-solved-${current.id}`, '1')
    setSolved([...solved, current.id])
  }

  return <div className="labs" ref={container} tabIndex={-1}>
    {current ? <Workspace key={current.id} exercise={current} onSolved={complete}
      back={'?' + query('exercise', '')} next={next && '?' + query('exercise', next.id)} /> : <>
      <nav className="lab-tracks" aria-label={copy.labs[0]}>
        <Link aria-current={!esp ? 'page' : undefined} to={'?' + query('lab', '')}>
          <CodeXml aria-hidden="true" /><span>{t.algorithms}<small>JavaScript</small></span>
        </Link>
        <Link onMouseEnter={prepareEspLab} onFocus={prepareEspLab} aria-current={esp ? 'page' : undefined} to={'?' + query('lab', 'esp')}>
          <Braces aria-hidden="true" /><span>{t.esp}<small>{t.programming}</small></span>
        </Link>
        <div><ShieldCheck aria-hidden="true" /><span>{t.security}<small>{t.soon}</small></span></div>
      </nav>
      {esp ? <EspLab /> : <>
      <div className="mt-f34 flex flex-wrap items-center justify-between gap-f13">
        <h2>{t.exercises}</h2>
        <span className="flex items-center gap-f8 text-sm font-semibold text-(--teal)">
          <CheckCircle2 size={17} aria-hidden="true" />{t.solved} · {solved.length} / {exercises.length}
          <progress aria-label={t.solved} className="h-2 w-24 accent-(--teal)" value={solved.length} max={exercises.length} />
        </span>
      </div>
      <div className="my-f21 flex flex-wrap gap-f8">
        <label className="lab-control flex flex-auto items-center gap-f8">
          <Search size={17} aria-hidden="true" />
          <input type="search" maxLength={200} aria-label={t.search} placeholder={t.search} className="w-full outline-none"
            value={search} onChange={e => update('q', e.target.value)} />
        </label>
        <select className="lab-control grow" aria-label={t.allTopics} value={topic}
          onChange={e => update('topic', e.target.value)}>
          <option value="">{t.allTopics}</option>
          {topics.map(key => <option key={key} value={key}>{t.topics[key]}</option>)}
        </select>
        <select className="lab-control grow" aria-label={t.allLevels} value={difficulty}
          onChange={e => update('level', e.target.value)}>
          <option value="">{t.allLevels}</option>
          {levels.map(key => <option key={key} value={key}>{t.levels[key]}</option>)}
        </select>
        {(search || topic || difficulty) && <button className="text-link" onClick={reset}>{t.reset}</button>}
      </div>
      {!visible.length && <p role="status">{t.empty}</p>}
      <ol className="lab-panel divide-y divide-(--line)">
        {visible.map(item => <li key={item.id}>
          <Link className="lab-row" onMouseEnter={prepareWorkspace} onFocus={prepareWorkspace} to={'?' + query('exercise', item.id)}>
            <span className="font-semibold">{item.title[language]}</span>
            <span className="text-sm text-(--muted)">{t.topics[item.topic]}</span>
            <span className="lab-level" data-level={item.difficulty}>{t.levels[item.difficulty]}</span>
            <span className="flex items-center gap-f8 text-sm font-semibold text-(--accent-strong)">
              {solved.includes(item.id) ? <><CheckCircle2 size={17} aria-hidden="true" />{t.resume}</> : <>{t.start}<ArrowRight size={17} aria-hidden="true" /></>}
            </span>
          </Link>
        </li>)}
      </ol>
      </>}
    </>}
  </div>
}
