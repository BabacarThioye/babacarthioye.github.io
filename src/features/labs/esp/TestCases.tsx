import { maxCaseLength, maxCases } from '../limits'
import type { ReactNode } from 'react'
import { CheckCircle2, Plus, Trash2, XCircle } from 'lucide-react'
import type { Diagnostic, ValidationResult } from 'algo-interpreter'
import { usePortfolio } from '../../../app/i18n'
import { labsCopy } from '../copy'
import { espCopy } from './copy'
import type { ExampleCase } from './cases'
import { firstDifference } from './output'

interface Props {
  cases: ExampleCase[]
  disabled: boolean
  report?: ValidationResult
  diagnostic: (error: Diagnostic) => ReactNode
  change: (tests: ExampleCase[]) => void
}

export function TestCases({ cases, disabled, report, diagnostic, change }: Props) {
  const { language } = usePortfolio()
  const t = espCopy[language]
  const lab = labsCopy[language]
  return <section className="lab-panel p-(--inset)">
    <h3 className="text-lg">{t.tests}</h3>
    <p className="my-f8 text-sm">{t.help}</p>
    {cases.map((item, index) => {
      const row = report?.cases[index]
      const diff = row && !row.passed && row.actual.status === 'completed' && firstDifference(item.expected, row.actual.outputText)
      const Icon = row?.passed ? CheckCircle2 : XCircle
      return <fieldset key={index} disabled={disabled} className="border-t border-(--line) py-f8 text-sm">
        <div className="flex items-center justify-between gap-f5">
          <h4 className="flex flex-wrap items-center gap-f8 font-semibold">
            {lab.test} {index + 1}
            {row ? <span className={'flex items-center gap-f5 ' + (row.passed ? 'text-(--teal)' : 'text-(--danger)')}>
              <Icon size={16} aria-hidden="true" />{row.passed ? lab.success :
                row.actual.status === 'waiting-input' ? t.missing : row.actual.diagnostics.length ? lab.error : t.mismatch}
            </span> : report && t.skipped}
          </h4>
          <button type="button" className="grid size-11 shrink-0 place-items-center text-(--muted) disabled:opacity-40"
            disabled={cases.length === 1} aria-label={t.remove + ' ' + (index + 1)} title={t.remove}
            onClick={() => change(cases.filter((_, i) => i !== index))}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-f8">
          {(['input', 'expected'] as const).map(key => (
            <label key={key} className="grid gap-f5 text-(--muted)">
              {key === 'input' ? t.inputs : t.exact}
              <textarea rows={2} className="lab-control w-full resize-y px-f8 font-mono text-(--ink)"
                spellCheck={false} value={item[key]} maxLength={maxCaseLength} onChange={event => {
                  change(cases.map((test, i) => i === index ? { ...test, [key]: event.target.value } : test))
                }} />
            </label>
          ))}
        </div>
        {row && <div className="mt-f8 grid gap-f5">
          {row.actual.inputRequest && <span className="text-(--danger)">
            {t.missingValue} <strong>{row.actual.inputRequest.name}</strong> ({t.types[row.actual.inputRequest.type]}).
          </span>}
          {diff ? <>
            <span className="text-(--danger)">{t.difference} · {t.line} {diff.line}, {t.column} {diff.column}</span>
            <pre>{lab.expected} → {JSON.stringify(item.expected)}{'\n'}{lab.output} → {JSON.stringify(row.actual.outputText)}</pre>
          </> : (row.actual.outputText || row.actual.status === 'completed') && <div>
            <span className="text-(--muted)">{lab.output}</span>
            <pre>{row.actual.outputText || lab.blank}</pre>
          </div>}
          {row.actual.diagnostics.map(diagnostic)}
        </div>}
      </fieldset>
    })}
    <button className="text-link disabled:opacity-50" disabled={disabled || cases.length >= maxCases}
      onClick={() => change([...cases, { input: '', expected: '' }])}>
      <Plus size={16} aria-hidden="true" />{t.add}
    </button>
  </section>
}
