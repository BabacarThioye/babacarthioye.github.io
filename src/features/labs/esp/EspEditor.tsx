import { useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { acceptCompletion, autocompletion } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { Compartment, EditorState, Transaction } from '@codemirror/state'
import { Decoration, EditorView, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { closeBlock, completeEsp } from './completion'
import { espLanguage } from './language'

export type EspEditorProps = {
  language: 'esp'; code: string; label: string; disabled: boolean; onChange: (value: string) => void
  field: RefObject<EditorView | null>; marker?: readonly [number, number]
}

const settings = new Compartment()
const error = new Compartment()
const theme = EditorView.theme({
  '&': { height: 'clamp(16rem, 38vh, 30rem)', color: 'var(--ink)', backgroundColor: 'var(--surface)' },
  '&.cm-focused': { outline: '2px solid var(--accent)' },
  '.cm-scroller': { font: '400 .9375rem/1.65 ui-monospace, monospace' },
  '.cm-content': { caretColor: 'var(--ink)' },
  '.cm-line': { paddingInline: 'var(--spacing-f8)' },
  '.cm-gutters': { backgroundColor: 'var(--surface-muted)', color: 'var(--muted)', borderColor: 'var(--line)' },
  '.cm-activeLine': { backgroundColor: 'var(--decoration-blue)' },
  '.cm-error': { backgroundColor: 'color-mix(in srgb, var(--danger) 13%, transparent)', textDecoration: 'underline wavy var(--danger)' },
  '.tok-keyword': { color: 'var(--violet)', fontWeight: '600' },
  '.tok-typeName, .tok-definition': { color: 'var(--accent-strong)' },
  '.tok-number, .tok-bool': { color: 'var(--danger)' },
  '.tok-string': { color: 'var(--teal)' },
  '.tok-comment': { color: 'var(--muted)', fontStyle: 'italic' },
  '.tok-operator': { color: 'var(--violet)' },
  '.cm-tooltip': { backgroundColor: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', borderRadius: '6px' },
  '.cm-tooltip-autocomplete > ul': { maxWidth: 'min(80vw, 30rem)', fontSize: '.875rem' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
  '.cm-snippetField': { backgroundColor: 'var(--accent-soft)' },
  '.cm-content ::selection, .cm-content::selection': { color: 'var(--accent-foreground)', backgroundColor: 'var(--accent)' },
})

function attributes(label: string, disabled: boolean) {
  return [EditorState.readOnly.of(disabled), EditorView.editable.of(!disabled),
    EditorView.contentAttributes.of({ 'aria-label': label, 'aria-readonly': String(disabled), tabindex: '0',
      spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' })]
}

export default function EspEditor({ field: viewRef, code, label, disabled, marker, onChange }: EspEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const [initial] = useState({ code, label, disabled })
  const change = useEffectEvent(onChange)
  useLayoutEffect(() => {
    // Constructed stylesheets in a shadow root preserve the site's strict style-src.
    const element = host.current!
    const root = element.shadowRoot ?? element.attachShadow({ mode: 'open' })
    const view = new EditorView({
      root, parent: root, doc: initial.code,
      extensions: [
        espLanguage, theme, lineNumbers(), highlightActiveLine(), history(),
        settings.of(attributes(initial.label, initial.disabled)), error.of([]),
        autocompletion({ override: [completeEsp], activateOnTypingDelay: 100 }),
        keymap.of([{ key: 'Tab', run: acceptCompletion }, { key: 'Enter', run: closeBlock }, ...defaultKeymap, ...historyKeymap]),
        EditorState.changeFilter.of(tr => !tr.docChanged || (!tr.startState.readOnly && tr.newDoc.length <= 32000)),
        EditorView.updateListener.of(update => {
          if (update.docChanged && !update.transactions.some(tr => tr.annotation(Transaction.remote))) {
            change(update.state.doc.toString())
          }
        }),
      ],
    })
    viewRef.current = view
    return () => { viewRef.current = null; view.destroy() }
  }, [viewRef, initial])

  useLayoutEffect(() => {
    viewRef.current?.dispatch({ effects: settings.reconfigure(attributes(label, disabled)) })
  }, [viewRef, label, disabled])

  useLayoutEffect(() => {
    const view = viewRef.current!
    if (view.state.doc.toString() !== code) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, filter: false,
        annotations: Transaction.remote.of(true) })
    }
  }, [code, viewRef])

  const [from, to] = marker ?? []
  useLayoutEffect(() => {
    const view = viewRef.current!
    const marks = []
    if (from != null && to != null) {
      const line = view.state.doc.lineAt(from)
      const mark = { class: 'cm-error' }
      marks.push(from === to || from === line.to ? Decoration.line(mark).range(line.from) : Decoration.mark(mark).range(from, to))
    }
    view.dispatch({ effects: error.reconfigure(EditorView.decorations.of(Decoration.set(marks))) })
  }, [viewRef, from, to])

  return <div ref={host} className="border-y border-(--line)" />
}
