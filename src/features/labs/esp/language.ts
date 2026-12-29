import { indentOnInput, indentUnit, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { classHighlighter } from '@lezer/highlight'

export const fold = (text: string) => text.normalize('NFD').replace(/[\p{M}'’]/gu, '').toLowerCase()
export const scalars = ['entier', 'réel', 'booléen', 'caractère', 'chaîne']
const types = new Set(['tableau', ...scalars.flatMap(type => [fold(type), fold(type) + 's'])])
const keywords = new Set([
  'algorithme', 'constantes', 'variables', 'debut', 'fin', 'saisir', 'afficher', 'si', 'alors', 'sinon', 'finsi',
  'tant', 'que', 'faire', 'fintq', 'pour', 'de', 'pas', 'finpour', 'repeter', 'jusqua', 'selon', 'finselon',
  'procedure', 'fonction', 'finfonction', 'retourner', 'donnee-resultat', 'd',
])
const closers = new Set(['finsi', 'finpour', 'fintq', 'finselon', 'jusqua'])
const sections = new Set(['variables', 'constantes', 'debut'])
const start = /^(?:jusqu['’][aà]|donn[ée]es?-r[ée]sultats?)(?![\p{L}\p{M}\p{N}_])|^d['’]|^\p{L}[\p{L}\p{M}\p{N}_]*/iu

// Styling and indentation tolerate incomplete lines. Only the ESP compiler validates them.
const esp = StreamLanguage.define({
  name: 'esp',
  startState: () => ({ comment: false, depth: 0, first: '' }),
  token(stream, state) {
    if (stream.sol()) state.first = ''
    if (state.comment || stream.match('/*')) {
      state.comment = !stream.match(/^.*?\*\//)
      if (state.comment) stream.skipToEnd()
      return 'comment'
    }
    if (stream.eatSpace()) return null
    if (stream.match(/^(?:\/\/|[►▶]).*/)) return 'comment'
    if (stream.match(start)) {
      const raw = stream.current()
      const key = fold(raw)
      if (!state.first) state.first = key
      if (sections.has(key)) state.depth = 1
      if (key === 'fin' || key === 'finfonction') state.depth = 0
      if (['alors', 'faire', 'repeter'].includes(key)) state.depth++
      if (closers.has(key) && !(key === 'jusqua' && state.first === 'pour')) state.depth = Math.max(0, state.depth - 1)
      if (types.has(key)) return 'typeName'
      if (key === 'vrai' || key === 'faux') return 'bool'
      if (['et', 'ou', 'non', 'div', 'mod'].includes(key)) return 'operator'
      if (key === 'd' && raw.length === 1) return 'variableName'
      if (key.startsWith('donnee') && key.includes('-resultat')) return 'keyword'
      if (['procedure', 'fonction'].includes(state.first) && /^(donnees?|resultats?)$/.test(key) && stream.match(/^\s+\p{L}/u, false)) return 'keyword'
      if (keywords.has(key) || (key === 'a' && state.first === 'pour' && /à/i.test(raw))) return 'keyword'
      if (stream.match(/^\s*\(/, false)) return 'variableName.definition'
      return 'variableName'
    }
    const quote = stream.eat(/["'“”‘’]/)
    if (quote) {
      const end = quote === '“' ? '”' : quote === '‘' ? '’' : quote
      while (!stream.eol()) {
        const c = stream.next()
        if (c === end) break
        if (c === '\\') stream.next()
      }
      return 'string'
    }
    if (stream.match(/^\d+(?:\.\d+)?/)) return 'number'
    if (stream.match(/^(?:<-|!=|[<>]=|[←⟵<>=≠≥≤+*/^−∗×∧-])/)) return 'operator'
    stream.next()
    return null
  },
  indent(state, after, context) {
    const key = fold(after.match(start)?.[0] ?? '')
    if (sections.has(key) || ['fin', 'finfonction', 'algorithme', 'procedure', 'fonction'].includes(key)) return 0
    return Math.max(0, state.depth - Number(closers.has(key) || key === 'sinon')) * context.unit
  },
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    indentOnInput: /^\s*(?:fin(?:si|pour|tq|selon|fonction)?|sinon|jusqu['’]?[àa]|d[ée]but|variables|constantes)$/i,
  },
})

export const espLanguage = [esp, syntaxHighlighting(classHighlighter), indentUnit.of('    '), indentOnInput()]
