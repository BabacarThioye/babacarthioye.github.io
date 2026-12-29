import { useEffect, useRef, useState } from 'react'
import { CheckCheck, Play, RotateCcw, Square, Terminal } from 'lucide-react'
import type { EditorView } from '@codemirror/view'
import type { Diagnostic } from 'algo-interpreter'
import { usePortfolio } from '../../../app/i18n'
import { preference } from '../../../app/preferences'
import { Editor } from '../Editor'
import { labsCopy } from '../copy'
import { markerRange, readCases, toTestCase, type ExampleCase, type SourceRange } from './cases'
import { espCopy } from './copy'
import { explain } from './diagnostics'
import { inputHelp, samples } from './input'
import examples from './examples.json'
import { createSessionClient, type State } from './session'
import { TestCases } from './TestCases'
import { useCheck } from './useCheck'

export function EspLab() {
  const { language } = usePortfolio()
  const t = espCopy[language]
  const [index, setIndex] = useState(0)
  const [autocomplete, setAutocomplete] = useState(() => preference('labs-esp-autocomplete') !== 'false')
  function toggleAutocomplete() {
    setAutocomplete(!autocomplete)
    preference('labs-esp-autocomplete', String(!autocomplete))
  }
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
    <Program key={index} example={examples[index]} autocomplete={autocomplete} toggleAutocomplete={toggleAutocomplete} />
  </>
}

function Program({ example, autocomplete, toggleAutocomplete }: {
  example: typeof examples[number]; autocomplete: boolean; toggleAutocomplete: () => void
}) {
  const { language } = usePortfolio()
  const t = espCopy[language]
  const lab = labsCopy[language]
  const key = `labs-esp-${example.id}` as const
  const caseKey = `${key}-tests` as const
  const [code, setCode] = useState(() => {
    const saved = preference(key)?.replace(/\r\n?/g, '\n').slice(0, 32000)
    // Upgrade only the unedited previous starter, never an author's own program.
    if (example.id === 'factorielle' && saved === example.source.replace(/Répéter[\s\S]*?Jusqu'à nombre >= 0/, 'Saisir nombre')) return example.source
    return saved ?? example.source
  })
  const [cases, setCases] = useState(() => {
    const saved = readCases(preference(caseKey), example.cases)
    return example.id === 'factorielle' && JSON.stringify(saved) === JSON.stringify(example.cases.slice(0, 3)) ? example.cases : saved
  })
  const [state, update] = useState<State>({ phase: 'idle' })
  const [client] = useState(() => createSessionClient(update))
  useEffect(() => client.dispose, [client])
  const field = useRef<EditorView>(null)
  const result = state.phase === 'result' ? state.result : undefined
  const transcript = state.phase === 'result' ? state.transcript : ''
  const report = state.phase === 'validation' ? state.result : undefined
  const request = result?.inputRequest
  const busy = state.phase === 'running' || state.phase === 'testing' || !!request
  const [selected, select] = useState<Diagnostic>()
  const [invalid, setInvalid] = useState(false)
  const retry = request && invalid ? inputHelp(request) : undefined
  const promptForm = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (invalid) promptForm.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [invalid])
  const live = useCheck(code, state.phase === 'idle')
  const marker = request && invalid
    ? { ...request, endLine: request.line, endColumn: request.column + request.name.split('(')[0].length }
    : live ?? selected ?? result?.diagnostics[0] ?? report?.cases.find(row => row.actual.diagnostics.length)?.actual.diagnostics[0]

  function clear() {
    client.dispose()
    setInvalid(false)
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

  function locate(range: SourceRange) {
    const editor = field.current
    if (!editor) return
    const [anchor, head] = markerRange(code, range)
    editor.dispatch({ selection: { anchor, head }, scrollIntoView: true })
    editor.focus()
  }

  function diagnostic(d: Diagnostic) {
    const { cause, suggestion } = explain(d, code)
    return <div lang="fr" key={d.code + d.line + d.column} className="rounded-button border-s-3 border-(--danger) bg-(--surface-muted) px-f13 pb-f8 text-sm">
      <button type="button" className="min-h-11 text-left text-(--danger) hover:underline"
        onClick={() => { select(d); locate(d) }}>
        <strong>Ligne {d.line}, colonne {d.column}</strong> · {espCopy.fr.locate}
      </button>
      <div><strong>Cause</strong> · {cause}</div>
      <div className="mt-f5"><strong>Correction</strong> · {suggestion}</div>
      <details className="mt-f8 text-(--muted)">
        <summary className="cursor-pointer">{espCopy.fr.details}</summary>
        <code>{d.code}</code> {cause !== d.message && d.message}
      </details>
    </div>
  }

  return <div className="esp-layout">
    <section className="lab-panel" aria-label={t.editor}>
      <div className="flex items-center gap-f8 px-f13 py-f5">
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-f8">
            <h3 className="text-base">{t.editor}</h3>
            <button type="button" role="switch" aria-checked={autocomplete} onClick={toggleAutocomplete}
              className="flex min-h-11 items-center gap-f8 rounded-button text-sm font-medium">
              {t.autocomplete}
              <span aria-hidden="true" className={`flex h-5 w-9 items-center rounded-full p-f2 ${autocomplete ? 'justify-end bg-(--accent)' : 'bg-(--muted)'}`}>
                <span className="size-4 rounded-full bg-(--paper)" />
              </span>
            </button>
          </div>
          {autocomplete && <span className="block pb-f5 text-xs text-(--muted)">{t.shortcuts}</span>}
        </div>
        <button className="grid size-11 place-items-center self-start" aria-label={t.reset} title={t.reset}
          onClick={() => {
            const modified = code !== example.source || JSON.stringify(cases) !== JSON.stringify(example.cases)
            if (modified && !window.confirm(t.confirm)) return
            edit(example.source)
            changeCases(example.cases)
          }}>
          <RotateCcw size={17} aria-hidden="true" />
        </button>
      </div>
      <Editor code={code} label={t.editor} onChange={edit} disabled={busy} language="esp" field={field} autocomplete={autocomplete}
        marker={marker && markerRange(code, marker)} />
      <div className="flex flex-wrap items-center justify-end gap-f8 p-f13">
        {busy ? <button className="lab-action" onClick={() => { setInvalid(false); client.stop() }}><Square size={15} aria-hidden="true" />{lab.stop}</button> : <>
          <button className="lab-action" onClick={() => { select(undefined); client.start(code, cases.map(toTestCase)) }}>
            <CheckCheck size={17} aria-hidden="true" />{t.test}
          </button>
          <button className="lab-action lab-submit" onClick={() => { select(undefined); client.start(code) }}>
            <Play size={16} aria-hidden="true" />{t.run}
          </button>
        </>}
      </div>
      {live && <div role="status" className="px-f13 pb-f13">{diagnostic(live)}</div>}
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
            {(transcript || result.status === 'completed') && <pre ref={node => {
              if (node) node.scrollTop = node.scrollHeight
            }}>{transcript || lab.blank}</pre>}
            {result.diagnostics.map(diagnostic)}
          </>}
        </div>
        {request && <form ref={promptForm} className="mt-f13 grid gap-f8" key={result?.consumedInputs} onSubmit={event => {
          event.preventDefault()
          const input = event.currentTarget.elements.namedItem('input') as HTMLInputElement
          const rejected = client.resume(input.value) === false
          setInvalid(rejected)
          if (rejected) {
            input.focus()
            input.select()
          }
        }}>
          <label htmlFor="esp-input" className="font-semibold">
            {request.name} · {t.types[request.type]}{!invalid && ` · ${t.line} ${request.line}, ${t.column} ${request.column}`}
          </label>
          {retry && marker && <div lang="fr" id="esp-retry" role="alert" className="rounded-button border-s-3 border-(--danger) bg-(--surface-muted) px-f13 pb-f8">
            <button type="button" className="min-h-11 text-left font-semibold text-(--danger) hover:underline"
              onClick={() => locate(marker)}>Ligne {request.line}, colonne {request.column} · Voir dans le code</button>
            <div><strong>Cause</strong> · {retry.cause}</div>
            <div className="mt-f5"><strong>Correction</strong> · {retry.suggestion} Valide avec Entrée.</div>
          </div>}
          <div className="flex flex-wrap gap-f8">
            <input id="esp-input" autoFocus autoComplete="off" className="lab-control flex-1" name="input" maxLength={4096}
              aria-invalid={invalid} aria-describedby={invalid ? 'esp-retry' : undefined}
              onInput={() => setInvalid(false)} placeholder={samples[request.type]} />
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
