import { lazy, useMemo, useRef, type ReactNode } from 'react'
import { classHighlighter, highlightTree } from '@lezer/highlight'
import { parser } from '@lezer/javascript'
import type { EspEditorProps } from './esp/EspEditor'

const EspEditor = lazy(() => import('./esp/EspEditor'))

function highlight(code: string) {
  const tokens: ReactNode[] = []
  let at = 0
  highlightTree(parser.parse(code), classHighlighter, (from, to, classes) => {
    tokens.push(code.slice(at, from), <span className={classes} key={from}>{code.slice(from, to)}</span>)
    at = to
  })
  return [...tokens, code.slice(at) + '\n']
}

type JavaScriptProps = {
  code: string; label: string; onChange: (value: string) => void; disabled: boolean; language?: 'js'
}

export function Editor(props: EspEditorProps | JavaScriptProps) {
  return props.language === 'esp' ? <EspEditor {...props} /> : <JavaScriptEditor {...props} />
}

function JavaScriptEditor({ code, label, onChange, disabled }: JavaScriptProps) {
  const layer = useRef<HTMLPreElement>(null)
  const gutter = useRef<HTMLPreElement>(null)
  const tokens = useMemo(() => highlight(code), [code])
  return <div className="lab-editor">
    <pre ref={gutter} aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</pre>
    <div className="relative">
      <pre ref={layer} aria-hidden="true">{tokens}</pre>
      <textarea aria-label={label} value={code} readOnly={disabled} spellCheck={false} autoCorrect="off"
        autoCapitalize="none" autoComplete="off" wrap="off" maxLength={32000}
        onScroll={({ currentTarget }) => {
          layer.current?.scrollTo(currentTarget.scrollLeft, currentTarget.scrollTop)
          gutter.current?.scrollTo(0, currentTarget.scrollTop)
        }} onChange={event => onChange(event.target.value)} />
    </div>
  </div>
}
