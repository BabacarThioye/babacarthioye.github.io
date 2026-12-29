import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Braces, CheckCircle2, CodeXml, Search, ShieldCheck } from 'lucide-react'
import { usePortfolio } from '../app/i18n'
import { preference } from '../app/preferences'
import { exercises, levels, topics } from '../features/labs/catalog'
import { labsCopy } from '../features/labs/copy'
import { Workspace } from '../features/labs/Workspace'
import { EspLab } from '../features/labs/esp/EspLab'
import { espCopy } from '../features/labs/esp/copy'
import '../styles/labs.css'

export default function LabsPage() {
  const { language } = usePortfolio()
  const t = labsCopy[language]
  const [params, setParams] = useSearchParams()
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

  const search = params.get('q') ?? ''
  const topic = params.get('topic') ?? ''
  const difficulty = params.get('level') ?? ''
  function query(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }
  const visible = exercises.filter(item =>
    (!topic || topic === item.topic) && (!difficulty || difficulty === item.difficulty) &&
    Object.values(item.title).join(' ').toLowerCase().includes(search.trim().toLowerCase()),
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
      <nav className="lab-tracks" aria-label="Learning Labs">
        <Link aria-current={!esp ? 'page' : undefined} to={'?' + query('lab', '')}>
          <CodeXml aria-hidden="true" /><span>{t.algorithms}<small>JavaScript</small></span>
        </Link>
        <Link aria-current={esp ? 'page' : undefined} to={'?' + query('lab', 'esp')}>
          <Braces aria-hidden="true" /><span>{espCopy[language].title}<small>{t.programming}</small></span>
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
          <input type="search" aria-label={t.search} placeholder={t.search} className="w-full outline-none"
            value={search} onChange={e => setParams(query('q', e.target.value), { replace: true })} />
        </label>
        <select className="lab-control grow" aria-label={t.allTopics} value={topic}
          onChange={e => setParams(query('topic', e.target.value), { replace: true })}>
          <option value="">{t.allTopics}</option>
          {topics.map(key => <option key={key} value={key}>{t.topics[key]}</option>)}
        </select>
        <select className="lab-control grow" aria-label={t.allLevels} value={difficulty}
          onChange={e => setParams(query('level', e.target.value), { replace: true })}>
          <option value="">{t.allLevels}</option>
          {levels.map(key => <option key={key} value={key}>{t.levels[key]}</option>)}
        </select>
        {(search || topic || difficulty) && <button className="text-link" onClick={() => setParams({}, { replace: true })}>{t.reset}</button>}
      </div>
      {!visible.length && <p role="status">{t.empty}</p>}
      <ol className="lab-panel divide-y divide-(--line)">
        {visible.map(item => <li key={item.id}>
          <Link className="lab-row" to={'?' + query('exercise', item.id)}>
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
