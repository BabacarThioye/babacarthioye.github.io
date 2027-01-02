import { useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { acceptCompletion, autocompletion, clearSnippet } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { Compartment, EditorState, StateEffect, StateField, Transaction } from '@codemirror/state'
import { Decoration, EditorView, highlightActiveLine, keymap, lineNumbers, type DecorationSet } from '@codemirror/view'
import { closeBlock, completeEsp } from './completion'
import { espLanguage } from './language'
import { maxSourceLength } from '../limits'

type EspEditorProps = {
  code: string; label: string; disabled: boolean; onChange: (value: string) => void
  field: RefObject<EditorView | null>; marker?: readonly [number, number]; autocomplete: boolean; executionLine?: number
}

const settings = new Compartment()
const completion = new Compartment()
const suggestions = [
  autocompletion({ override: [completeEsp], activateOnTypingDelay: 100 }),
  keymap.of([{ key: 'Tab', run: acceptCompletion }, { key: 'Enter', run: closeBlock }]),
]
const setMarker = StateEffect.define<DecorationSet>()
const diagnostic = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    // Positions from the previous draft are invalid as soon as the document changes.
    if (tr.docChanged) return Decoration.none
    for (const effect of tr.effects) if (effect.is(setMarker)) return effect.value
    return marks
  },
  provide: field => EditorView.decorations.from(field),
})
const theme = EditorView.theme({
  '&': { height: 'clamp(16rem, 38vh, 30rem)', color: 'var(--ink)', backgroundColor: 'var(--surface)' },
  '&.cm-focused': { outline: '2px solid var(--accent)' },
  '.cm-scroller': { font: '400 .9375rem/1.65 ui-monospace, monospace' },
  '.cm-content': { caretColor: 'var(--ink)' },
  '.cm-line': { paddingInline: 'var(--spacing-f8)' },
  '.cm-gutters': { backgroundColor: 'var(--surface-muted)', color: 'var(--muted)', borderColor: 'var(--line)' },
  '.cm-activeLine': { backgroundColor: 'var(--decoration-blue)' },
  '.cm-line.cm-execution': { backgroundColor: 'var(--accent-soft)', boxShadow: 'inset 4px 0 var(--accent)' },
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
    disabled ? EditorView.lineWrapping : highlightActiveLine(),
    EditorView.contentAttributes.of({ 'aria-label': label, 'aria-readonly': String(disabled), tabindex: '0',
      spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' })]
}

export default function EspEditor({ field: viewRef, code, label, disabled, autocomplete, marker, executionLine, onChange }: EspEditorProps) {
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
        espLanguage, theme, lineNumbers(), history(),
        settings.of(attributes(initial.label, initial.disabled)), diagnostic,
        completion.of([]), keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorState.changeFilter.of(tr => !tr.docChanged || (!tr.startState.readOnly && tr.newDoc.length <= maxSourceLength)),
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
    const view = viewRef.current!
    if (!autocomplete) clearSnippet(view)
    view.dispatch({ effects: completion.reconfigure(autocomplete ? suggestions : []) })
  }, [viewRef, autocomplete])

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
    const active = executionLine && view.state.doc.line(executionLine)
    if (active) marks.push(Decoration.line({ class: 'cm-execution' }).range(active.from))
    if (from != null && to != null) {
      const line = view.state.doc.lineAt(from)
      const mark = { class: 'cm-error' }
      marks.push(from === to || from === line.to ? Decoration.line(mark).range(line.from) : Decoration.mark(mark).range(from, to))
    }
    const highlight = setMarker.of(Decoration.set(marks, true))
    view.dispatch({ effects: active ? [highlight, EditorView.scrollIntoView(active.from, { y: 'nearest' })] : highlight })
  }, [viewRef, from, to, executionLine])

  return <div ref={host} className="border-y border-(--line)" />
}
