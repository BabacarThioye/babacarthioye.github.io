import { useMemo, useRef, type ReactNode, type Ref } from 'react'
import { classHighlighter, highlightTree } from '@lezer/highlight'
import { parser } from '@lezer/javascript'

function highlight(code: string) {
  const tokens: ReactNode[] = []
  let at = 0
  highlightTree(parser.parse(code), classHighlighter, (from, to, classes) => {
    tokens.push(code.slice(at, from), <span className={classes} key={from}>{code.slice(from, to)}</span>)
    at = to
  })
  return [...tokens, code.slice(at) + '\n']
}

export function Editor({ code, label, onChange, disabled, field, marker, language = 'js' }: {
  code: string; label: string; onChange: (value: string) => void; disabled: boolean
  field?: Ref<HTMLTextAreaElement>; marker?: readonly [number, number]; language?: 'js' | 'esp'
}) {
  const layer = useRef<HTMLPreElement>(null)
  const gutter = useRef<HTMLPreElement>(null)
  const tokens = useMemo(() => language === 'js' ? highlight(code) : code + '\n', [code, language])
  return <div className="lab-editor">
    <pre ref={gutter} aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</pre>
    <div className="relative">
      <pre ref={layer} aria-hidden="true">{marker ? <>
        {code.slice(0, marker[0])}<mark>{code.slice(...marker) || ' '}</mark>{code.slice(marker[1]) + '\n'}
      </> : tokens}</pre>
      <textarea ref={field} aria-label={label} value={code} readOnly={disabled} spellCheck={false} autoCorrect="off"
        autoCapitalize="none" autoComplete="off" wrap="off" maxLength={32000}
        onScroll={({ currentTarget }) => {
          layer.current?.scrollTo(currentTarget.scrollLeft, currentTarget.scrollTop)
          gutter.current?.scrollTo(0, currentTarget.scrollTop)
        }} onChange={event => onChange(event.target.value)} />
    </div>
  </div>
}
