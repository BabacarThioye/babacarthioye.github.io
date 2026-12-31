import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, FileCode2, Play, RotateCcw, Send, Square, Terminal, XCircle } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { preference } from '../../app/preferences'
import { starter, type Exercise } from './catalog'
import { labsCopy } from './copy'
import { maxSourceLength } from './limits'
import { Editor } from './Editor'
import { useRunner } from './useRunner'

type Props = { exercise: Exercise; back: string; next?: string; onSolved: () => void }

export default function Workspace({ exercise, onSolved, back, next }: Props) {
  const { language, t: translate } = usePortfolio()
  const t = labsCopy[language]
  const draft = `labs-code-${exercise.id}` as const
  const [code, setCode] = useState(() => preference(draft)?.slice(0, maxSourceLength) ?? starter)
  const [input, setInput] = useState(exercise.tests[0][0])
  const { start, stop, busy, results, phase, submit, reset } = useRunner(exercise, onSolved)
  const passed = results.filter(row => row.correct).length
  const solved = submit && passed === exercise.tests.length

  function edit(value: string) {
    setCode(value)
    preference(draft, value)
    reset()
  }

  return <>
    <div className="mb-f13 flex flex-wrap items-center justify-between gap-x-f13">
      <Link to={back} className="text-link"><ArrowLeft size={17} aria-hidden="true" />{t.back}</Link>
      <span className="text-sm text-(--muted)">{t.local} · {t.limits}</span>
    </div>
    <div className="lab-workspace">
      <section className="lab-panel p-(--inset)">
        <div className="mb-f13 flex flex-wrap items-center gap-f8 text-sm text-(--muted)">
          <span className="lab-level" data-level={exercise.difficulty}>{t.levels[exercise.difficulty]}</span>
          {t.topics[exercise.topic]}
        </div>
        <h2>{exercise.title[language]}</h2>
        <p className="my-f13">{exercise.statement[language]}</p>
        <p className="text-sm">{t.contract}</p>
        <h3 className="mt-f21 text-base">{t.input}</h3>
        <p className="text-sm">{exercise.input[language]}</p>
        <h3 className="mt-f13 text-base">{t.constraints}</h3>
        <p className="text-sm">{exercise.constraints}</p>
        {exercise.tests.slice(0, 2).map(([value, answer], i) => <div key={i} className="mt-f21">
          <h3 className="mb-f8 text-base">{t.example} {i + 1}</h3>
          <div className="grid grid-cols-2 gap-f8 rounded-button bg-(--surface-muted) p-f13 text-sm">
            <div><span className="text-(--muted)">{t.input}</span><pre>{value || t.blank}</pre></div>
            <div><span className="text-(--muted)">{t.output}</span><pre>{answer}</pre></div>
          </div>
        </div>)}
      </section>
      <section className="lab-panel" aria-label={t.editor}>
        <div className="flex items-center justify-between px-f13 py-f5">
          <h3 className="flex items-center gap-f8 text-base"><FileCode2 size={18} aria-hidden="true" />JavaScript</h3>
          <button disabled={busy || code === starter} aria-label={t.restore} title={t.restore}
            className="grid size-11 place-items-center text-(--muted) disabled:opacity-50"
            onClick={() => { if (window.confirm(t.confirm)) edit(starter) }}>
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        </div>
        <Editor label={t.editor} code={code} disabled={busy} onChange={edit} />
        <div className="p-f13">
          <label className="grid gap-f8 text-sm font-semibold">{t.custom}
            <textarea className="lab-control resize-y font-mono font-normal" rows={2} value={input} disabled={busy}
              maxLength={1000000} spellCheck={false} onChange={e => { setInput(e.target.value); if (!submit) reset() }} />
          </label>
          <div className="mt-f13 flex flex-wrap justify-end gap-f8">
            {busy ? <button className="lab-action" onClick={stop}><Square size={15} aria-hidden="true" />{t.stop}</button> : <>
              <button className="lab-action" onClick={() => start(code, input, false)}><Play size={16} aria-hidden="true" />{t.run}</button>
              <button className="lab-action lab-submit" onClick={() => start(code, input, true)}><Send size={16} aria-hidden="true" />{t.submit}</button>
            </>}
          </div>
        </div>
        <div className="lab-console border-t border-(--line) p-f13 text-sm" role="status" aria-live="polite">
          <h3 className="mb-f8 flex items-center gap-f8 text-base"><Terminal size={18} aria-hidden="true" />{t.console}</h3>
          {phase !== 'done' && <span className={phase === 'timeout' || phase === 'failed' ? 'text-(--danger)' : 'text-(--muted)'}>{t[phase]}</span>}
          {submit && results.length > 0 && <strong className={'block ' + (solved ? 'text-(--teal)' : 'text-(--ink)')}>
            {translate('content.testsPassed', { passed, count: exercise.tests.length })}
          </strong>}
          {results.map(({ output, logs, error, timeout, correct }, i) => {
            const [value, expected] = exercise.tests[i]
            const Icon = correct ? CheckCircle2 : XCircle
            return <div key={i} className="mt-f8">
              {submit && <span className={'flex items-center gap-f8 font-medium ' + (correct ? 'text-(--teal)' : 'text-(--danger)')}>
                <Icon size={16} aria-hidden="true" />{t.test} {i + 1}
                <span className="sr-only">{correct ? t.success : t.error}</span>
              </span>}
              {logs && <pre className="text-(--muted)">{logs}</pre>}
              {submit && !correct && <pre>{t.input} → {value || t.blank}{'\n'}{t.expected} → {expected}</pre>}
              {error ? !timeout && <pre className="text-(--danger)">{t.error} · {error}</pre> :
                (!submit || !correct) && <pre>{t.output} → {output || t.blank}</pre>}
            </div>
          })}
          {solved && next && <Link className="text-link mt-f8" to={next}>{t.next}<ArrowRight size={16} aria-hidden="true" /></Link>}
        </div>
      </section>
    </div>
  </>
}
