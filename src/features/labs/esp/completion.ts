import { snippetCompletion, type Completion, type CompletionContext } from '@codemirror/autocomplete'
import { ensureSyntaxTree, indentUnit } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import type { Command } from '@codemirror/view'
import { fold, scalars } from './language'

const blocks = [
  ['Si', 'Si #{condition} Alors\n\t#{}\nFinSi', 'FinSi'],
  ['Pour', 'Pour #{i} de #{1} à #{10} Faire\n\t#{}\nFinPour', 'FinPour'],
  ['Tant que', 'Tant que #{condition} Faire\n\t#{}\nFinTQ', 'FinTQ'],
  ['Répéter', 'Répéter\n\t#{}\nJusqu’à #{condition}', 'Jusqu’à'],
  ['Selon', 'Selon #{valeur} Faire\n\t#{1} : #{}\nFinSelon', 'FinSelon'],
].map(([label, template, detail]) => snippetCompletion(template, { label, detail, type: 'keyword' }))
const headers = [
  snippetCompletion('Algorithme #{MonProgramme}\nDébut\n\t#{}\nFin', { label: 'Algorithme', type: 'keyword' }),
  snippetCompletion('Fonction #{calcul}(#{x} : #{entier}) : #{entier}\nDébut\n\tRetourner #{x}\nFinFonction', { label: 'Fonction', type: 'keyword' }),
  snippetCompletion('Procédure #{écrire}(donnée #{x} : #{entier})\nDébut\n\t#{}\nFin', { label: 'Procédure', type: 'keyword' }),
]
const words = (...labels: string[]): Completion[] => labels.map(label => ({ label, type: 'keyword' }))
const identifier = /^\p{L}[\p{L}\p{M}\p{N}_]*/u

// Keep offsets intact, even in unfinished documents for which compile() has no AST.
function visibleSource(state: EditorState, pos: number) {
  const tree = ensureSyntaxTree(state, state.doc.length, 25)
  if (!tree) return
  const source = state.doc.toString()
  let text = '', offset = 0, hidden = false
  tree.iterate({ enter({ name, from, to }) {
    if (name !== 'comment' && name !== 'string') return
    if (from < pos && pos <= to) hidden = true
    text += source.slice(offset, from) + source.slice(from, to).replace(/[^\n]/g, ' ')
    offset = to
  } })
  if (!hidden) return text + source.slice(offset)
}

function contextOptions(source: string, from: number): Completion[] {
  const lines = source.split('\n')
  const row = source.slice(0, from).split('\n').length - 1
  const prefix = fold(source.slice(source.lastIndexOf('\n', from - 1) + 1, from).trim())
  const routines: Completion[] = []
  const locals: Completion[] = []
  let scope = '', section = ''
  const ends: string[] = []
  function names(group: string, type = 'variable') {
    for (const part of group.split(':')[0].split(',')) {
      const label = part.trim().match(identifier)?.[0]
      if (label) locals.push({ label, type })
    }
  }
  for (const [i, line] of lines.entries()) {
    const raw = line.trim()
    const first = raw.match(identifier)?.[0] ?? ''
    const key = fold(first)
    const rest = raw.slice(first.length).trim()
    if (['fonction', 'procedure', 'algorithme'].includes(key)) {
      const label = rest.match(identifier)?.[0]
      if (label && key !== 'algorithme') routines.push({ label, type: key === 'fonction' ? 'function' : 'method', detail: rest.slice(label.length) })
      if (i >= row) continue
      locals.length = ends.length = 0
      scope = key
      section = ''
      if (key !== 'algorithme') {
        const params = rest.match(/\((.*)\)/)?.[1] ?? ''
        for (const group of params.split(';')) names(group.trim().replace(/^(?:donn[ée]es?-r[ée]sultats?|donn[ée]es?|r[ée]sultats?)\s+/i, ''))
      }
    } else if (i < row) {
      if (key === 'fin' || key === 'finfonction') scope = section = ''
      if (['constantes', 'variables', 'debut'].includes(key)) section = key
      const declaration = key === section ? rest : raw
      if (section === 'variables' && declaration.includes(':')) names(declaration)
      if (section === 'constantes' && declaration.includes('=')) names(declaration.split('=')[0], 'constant')
      const block = blocks.find(item => fold(item.label.split(' ')[0]) === key)
      if (block) ends.push(block.detail!)
      if (ends.length && fold(ends.at(-1)!) === key) ends.pop()
    }
  }

  if (/^(fonction|procedure)\b/.test(prefix) || section === 'variables' || /^variables\b/.test(prefix)) {
    if (/\btableau.*\b(de|d)$/.test(prefix)) return words(...scalars)
    if (/^fonction\b.*\)\s*:$/.test(prefix)) return words(...scalars)
    if (prefix.endsWith(':')) return words(...scalars, 'tableau')
    if (/^procedure.*[(;]$/.test(prefix)) return words('donnée', 'résultat', 'donnée-résultat')
  }
  if (!scope) return headers.filter(item => item.label !== 'Algorithme' || !/^\s*algorithme\s/im.test(source))
  if (section !== 'debut') {
    if (prefix) return locals
    return words(...(!section ? ['Constantes'] : []), ...(section !== 'variables' ? ['Variables'] : []), 'Début')
  }
  const writable = locals.filter(item => item.type === 'variable')
  if (/^saisir\b/.test(prefix) || prefix === 'pour') return writable
  if (prefix) {
    if (prefix === 'tant') return words('que')
    if (/^pour\s+\S+$/.test(prefix) || prefix.endsWith(' pas')) return words('de')
    const values = [...locals, ...routines.filter(item => item.type === 'function'), ...words('Vrai', 'Faux', 'Non')]
    if (/^si\s/.test(prefix)) values.push(...words('Alors'))
    if (/^(pour|tant que|selon)\s/.test(prefix)) values.push(...words('Faire'))
    if (/^pour\s/.test(prefix)) values.push(...words('à', 'Jusqu’à', 'Pas de'))
    return [...values, ...words('Et', 'Ou', 'div', 'mod')]
  }
  const end = ends.at(-1)
  return [...blocks, ...words('Afficher', 'Saisir', end ?? (scope === 'fonction' ? 'FinFonction' : 'Fin')),
    ...(['FinSi', 'FinSelon'].includes(end ?? '') ? words('Sinon') : []),
    ...(scope === 'fonction' ? words('Retourner') : []), ...writable, ...routines.filter(item => item.type === 'method')]
}

export function completeEsp(ctx: CompletionContext) {
  const word = ctx.matchBefore(/(?:jusqu['’][àa]?|\p{L}[\p{L}\p{M}\p{N}_]*)/iu)
  if (ctx.state.readOnly || (!word && !ctx.explicit)) return null
  const source = visibleSource(ctx.state, ctx.pos)
  if (source == null) return null
  const from = word?.from ?? ctx.pos
  const prefix = fold(word?.text ?? '')
  const options = contextOptions(source, from).filter(item => fold(item.label).startsWith(prefix))
  if (!ctx.explicit && options.some(item => !item.apply && item.label.toLowerCase() === word?.text.toLowerCase())) return null
  return options.length ? { from, options, filter: false as const } : null
}

// For manually written headers, Enter supplies the missing end at the same indentation.
export const closeBlock: Command = ({ state, dispatch }) => {
  const { head, empty } = state.selection.main
  const line = state.doc.lineAt(head)
  if (state.readOnly || !empty || head !== line.to) return false
  const source = visibleSource(state, head)
  if (!source) return false
  const header = fold(source.slice(line.from, head).trim()).replace(/\s+/g, ' ')
  if (!/^(si .+ alors|(?:pour|tant que|selon) .+ faire|repeter)$/.test(header)) return false
  const end = blocks.find(item => header.startsWith(fold(item.label)))!.detail!
  const indent = line.text.match(/^\s*/)![0]
  const next = source.slice(head).match(/\n([ \t]*)(\S+)/)
  if (next && (next[1].length > indent.length || (next[1].length === indent.length && fold(next[2]) === fold(end)))) return false
  const body = '\n' + indent + state.facet(indentUnit)
  dispatch(state.update({ changes: { from: head, insert: body + '\n' + indent + end + (end === 'Jusqu’à' ? ' ' : '') },
    selection: { anchor: head + body.length }, scrollIntoView: true, userEvent: 'input' }))
  return true
}
