import { CompletionContext } from '@codemirror/autocomplete'
import { getIndentation, syntaxTree } from '@codemirror/language'
import { EditorState, type Transaction } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { describe, expect, it } from 'vitest'
import { closeBlock, completeEsp } from './completion'
import { espLanguage } from './language'

function editor(source: string) {
  const pos = source.indexOf('|')
  let state = EditorState.create({
    doc: source.replace('|', ''), selection: { anchor: pos }, extensions: espLanguage,
  })
  return { get state() { return state }, dispatch(tr: Transaction) { state = tr.state } } as EditorView
}

function options(source: string) {
  const { state } = editor(source)
  return completeEsp(new CompletionContext(state, state.selection.main.head, true))?.options ?? []
}

function labels(source: string) {
  return options(source).map(item => item.label)
}

const program = `Fonction double(n : entier) : entier
Variables privé : entier
Début
    Retourner n * 2
FinFonction
Algorithme Essai
Constantes MAX = 10
Variables
    âge, i : entier
Début
    `

describe('ESP editor', () => {
  it('distinguishes literals, operators, comments and accented keywords', () => {
    const { state } = editor('DÉBUT\nAfficher "Si", 2 + 3 // Fin\n► Si\n▶ Fin\n|')
    expect(syntaxTree(state).toString()).toContain('keyword,keyword,string,number,operator,number,comment')
  })

  it('offers types and accents in declarations, not instructions', () => {
    expect(labels('Fonction calcul() : |')).not.toContain('tableau')
    expect(labels('Algorithme Test\nVariables\n    prix : re|')).toEqual(['réel'])
    expect(labels('Algorithme Test\nVariables n : |')).toContain('tableau')
    expect(labels('Algorithme Test\nVariables n : |')).not.toContain('Si')
    expect(labels('Procédure test(|')).toContain('donnée-résultat')
  })

  it('lets Enter start a new line after a complete variable or keyword', () => {
    for (const suffix of ['Afficher âge', 'Si Vrai Alors', 'Pour i de 1 à MAX Faire']) {
      const { state } = editor(program + suffix + '|')
      expect(completeEsp(new CompletionContext(state, state.doc.length, false))).toBeNull()
    }
  })

  it('completes routine headers and suggests procedures only as instructions', () => {
    const code = 'Procédure montrer(donnée x : entier)\nDébut\n    Afficher x\nFin\n'
    expect(labels('Fon|')).toEqual(['Fonction'])
    expect(labels(code + program + 'mon|')).toEqual(['montrer'])
    expect(labels(code + program + 'Afficher mon|')).toEqual([])
    expect(labels(program + 'Si Vrai Alors\n    |')).toContain('FinSi')
  })

  it('limits suggestions to the active scope and the kind of expression', () => {
    expect(labels(program + 'Saisir |')).toEqual(['âge', 'i'])
    expect(labels(program + 'Afficher |')).toEqual(expect.arrayContaining(['âge', 'MAX', 'double']))
    expect(labels(program + 'Afficher do|')).toEqual(['double'])
    expect(labels(program + 'Afficher |')).not.toContain('privé')
    expect(labels(program.replace('Retourner n', 'Retourner |'))).toContain('n')
    expect(labels(program + 'Ret|')).toEqual([])
    expect(labels('Algorithme T\nDébut\nAfficher |\nFin\nFonction après() : entier')).toContain('après')
  })

  it.each(['// Si', '► Aff', '/*\nSi', 'Afficher "x', "Afficher 'a"])('ignores %s', part => {
    expect(labels(program + part + '|')).toEqual([])
  })

  it.each([
    ['Si', 'Si Vrai Alors', 'FinSi'], ['Pour', 'Pour i de 1 à MAX Faire', 'FinPour'],
    ['Tant que', 'Tant que Vrai Faire', 'FinTQ'], ['Répéter', 'Répéter', 'Jusqu’à'],
    ['Selon', 'Selon i Faire', 'FinSelon'],
  ])('inserts the %s snippet and closes a manually typed header', (label, header, end) => {
    const view = editor(program + '|\nFin')
    const item = options(program + '|\nFin').find(item => item.label === label)!
    if (typeof item.apply !== 'function') throw Error(label)
    item.apply(view, item, program.length, program.length)
    expect(view.state.doc.toString()).toContain('\n        ')
    expect(view.state.doc.toString()).toContain('\n    ' + end)
    const manual = editor(program + header + '|\nFin')
    expect(closeBlock(manual)).toBe(true)
    expect(manual.state.doc.toString()).toContain(header + '\n        \n    ' + end)
    expect(closeBlock(editor(program + header + '|\n    ' + end))).toBe(false)
  })

  it('indents nested blocks and dedents their endings', () => {
    const { state } = editor('Algorithme T\nDébut\n    Si Vrai Alors\n        Pour i de 1 jusqu’à 5 Faire\n            Afficher i\n        FinPour\n    Sinon\n        Afficher 1\n    FinSi\nFin|')
    expect(Array.from({ length: state.doc.lines }, (_, i) => getIndentation(state, state.doc.line(i + 1).from)))
      .toEqual([0, 0, 4, 8, 12, 8, 4, 8, 4, 0])
  })
})
