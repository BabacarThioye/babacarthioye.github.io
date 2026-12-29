import { useEffect, useRef, useState } from 'react'
import { CheckCheck, Play, RotateCcw, Square, Terminal } from 'lucide-react'
import type { Diagnostic } from 'algo-interpreter'
import { usePortfolio } from '../../../app/i18n'
import { preference } from '../../../app/preferences'
import { Editor } from '../Editor'
import { labsCopy } from '../copy'
import { markerRange, readCases, toTestCase, type ExampleCase } from './cases'
import { espCopy } from './copy'
import examples from './examples.json'
import { createSessionClient, type State } from './session'
import { TestCases } from './TestCases'

export function EspLab() {
  const { language } = usePortfolio()
  const t = espCopy[language]
  const [index, setIndex] = useState(0)
  return <>
    <div className="my-f21 flex flex-wrap items-center justify-between gap-f13">
      <h2>{t.title}</h2>
      <label className="flex items-center gap-f8 text-sm font-medium">
        {t.choose}
        <select className="lab-control" value={index} onChange={event => setIndex(Number(event.target.value))}>
          {t.examples.map((name, i) => <option key={i} value={i}>{name}</option>)}
        </select>
      </label>
    </div>
    <Program key={index} example={examples[index]} />
  </>
}

function Program({ example }: { example: typeof examples[number] }) {
  const { language } = usePortfolio()
  const t = espCopy[language]
  const lab = labsCopy[language]
  const key = `labs-esp-${example.id}` as const
  const caseKey = `${key}-tests` as const
  const [code, setCode] = useState(() => preference(key)?.slice(0, 32000) ?? example.source)
  const [cases, setCases] = useState(() => readCases(preference(caseKey), example.cases))
  const [state, update] = useState<State>({ phase: 'idle' })
  const [client] = useState(() => createSessionClient(update))
  useEffect(() => client.dispose, [client])
  const field = useRef<HTMLTextAreaElement>(null)
  const result = state.phase === 'result' ? state.result : undefined
  const report = state.phase === 'validation' ? state.result : undefined
  const request = result?.inputRequest
  const busy = state.phase === 'running' || state.phase === 'testing' || !!request
  const [selected, select] = useState<Diagnostic>()
  const marker = selected ?? result?.diagnostics[0] ?? report?.cases.find(row => row.actual.diagnostics.length)?.actual.diagnostics[0]

  function clear() {
    client.dispose()
    update({ phase: 'idle' })
    select(undefined)
  }

  function edit(value: string) {
    clear()
    setCode(value)
    preference(key, value)
  }

  function changeCases(values: ExampleCase[]) {
    clear()
    setCases(values)
    preference(caseKey, JSON.stringify(values))
  }

  function diagnostic(d: Diagnostic) {
    return <button key={d.code + d.line + d.column} type="button" className="block min-h-11 text-left text-sm text-(--danger) hover:underline"
      onClick={() => {
        select(d)
        const editor = field.current
        if (!editor) return
        editor.focus()
        editor.setSelectionRange(...markerRange(code, d))
        const height = parseFloat(getComputedStyle(editor).lineHeight)
        editor.scrollTop = Math.max(0, (d.line - 3) * height)
        editor.scrollLeft = Math.max(0, (d.column - 8) * parseFloat(getComputedStyle(editor).fontSize) * 0.6)
      }}>
      <strong>{t.line} {d.line}, {t.column} {d.column} · {d.code}</strong>
      <span className="block" lang="fr">{d.message}</span>
    </button>
  }

  return <div className="esp-layout">
    <section className="lab-panel" aria-label={t.editor}>
      <div className="flex items-center justify-between gap-f8 px-f13 py-f5">
        <h3 className="text-base">{t.editor}</h3>
        <button className="grid size-11 place-items-center" aria-label={t.reset} title={t.reset}
          onClick={() => {
            const modified = code !== example.source || JSON.stringify(cases) !== JSON.stringify(example.cases)
            if (modified && !window.confirm(t.confirm)) return
            edit(example.source)
            changeCases(example.cases)
          }}>
          <RotateCcw size={17} aria-hidden="true" />
        </button>
      </div>
      <Editor code={code} label={t.editor} onChange={edit} disabled={busy} language="esp" field={field}
        marker={marker && markerRange(code, marker)} />
      <div className="flex flex-wrap items-center justify-end gap-f8 p-f13">
        {busy ? <button className="lab-action" onClick={client.stop}><Square size={15} aria-hidden="true" />{lab.stop}</button> : <>
          <button className="lab-action" onClick={() => { select(undefined); client.start(code, cases.map(toTestCase)) }}>
            <CheckCheck size={17} aria-hidden="true" />{t.test}
          </button>
          <button className="lab-action lab-submit" onClick={() => { select(undefined); client.start(code) }}>
            <Play size={16} aria-hidden="true" />{t.run}
          </button>
        </>}
      </div>
      <div className="lab-console border-t border-(--line) p-f13 text-sm">
        <h3 className="mb-f8 flex items-center gap-f8 text-base"><Terminal size={18} aria-hidden="true" />{lab.console}</h3>
        <div role="status" className="grid gap-f8">
          {state.phase === 'idle' ? t.intro : state.phase === 'stopped' ? lab.stopped
            : state.phase !== 'result' && state.phase !== 'validation' && t[state.phase]}
          {report && <strong className={report.success ? 'text-(--teal)' : 'text-(--danger)'}>
            {report.passed} / {report.total} {lab.passed} · {t.failedCount} {report.failed} · {t.skipped} {report.skipped}
          </strong>}
          {report?.stoppedReason && <span lang="fr">{report.stoppedReason}</span>}
          {result && <>
            <span className="text-(--muted)">
              {result.status === 'completed' && <strong className="text-(--teal)">{t.completed} · </strong>}
              {result.steps} {t.steps} · {result.executionTimeMs.toFixed(1)} ms
            </span>
            {(result.outputText || result.status === 'completed') && <pre>{result.outputText || lab.blank}</pre>}
            {result.diagnostics.map(diagnostic)}
          </>}
        </div>
        {request && <form className="mt-f13 grid gap-f8" key={result?.consumedInputs} onSubmit={event => {
          event.preventDefault()
          client.resume(String(new FormData(event.currentTarget).get('input') ?? ''))
        }}>
          <label htmlFor="esp-input" className="font-semibold">
            {request.name} · {t.types[request.type]} · {t.line} {request.line}, {t.column} {request.column}
          </label>
          <div className="flex flex-wrap gap-f8">
            <input id="esp-input" autoFocus autoComplete="off" className="lab-control flex-1" name="input" maxLength={4096} />
            <button type="submit" className="lab-action lab-submit">{t.enter}</button>
          </div>
        </form>}
        {result?.variablesTruncated ? <p>{t.omitted}</p> : result && Object.keys(result.variables).length > 0 &&
          <details className="mt-f13">
            <summary className="cursor-pointer font-semibold">{t.variables}</summary>
            <pre>{JSON.stringify(result.variables, null, 2)}</pre>
          </details>}
      </div>
    </section>
    <TestCases cases={cases} disabled={busy} report={report} diagnostic={diagnostic} change={changeCases} />
  </div>
}
