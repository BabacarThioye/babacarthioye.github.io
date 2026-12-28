import { describe, expect, it } from 'vitest'
import { exercises, levels, matches } from './catalog'
import { labsCopy } from './copy'
import { createEngine, evaluate } from './engine'

const engine = await createEngine()
const solutions: Record<string, string> = {
  sum: 'return input.split(" ").reduce((s,v) => s + Number(v), 0)',
  palindrome: 'return input.toLowerCase() === [...input.toLowerCase()].reverse().join("") ? "YES" : "NO"',
  frequency: 'return [...input].find(c => input.indexOf(c) === input.lastIndexOf(c)) ?? -1',
  brackets: 'while (/\\(\\)|\\[\\]|\\{\\}/.test(input)) input = input.replace(/\\(\\)|\\[\\]|\\{\\}/g,""); return input ? "NO" : "YES"',
  search: 'const [target, row] = input.split("\\n"); return row.split(" ").indexOf(target)',
  subarray: 'let best = -Infinity, sum = 0; for (const n of input.split(" ").map(Number)) {sum = Math.max(0, sum) + n; best = Math.max(best, sum)} return best',
  window: String.raw`
    const [word, needed] = input.split("\n")
    for (let n = needed.length; n <= word.length; n++) {
      for (let i = 0; i + n <= word.length; i++) {
        const part = [...word.slice(i, i + n)]
        if ([...needed].every(c => part.includes(c) && part.splice(part.indexOf(c), 1))) return n
      }
    }
    return -1`,
  histogram: `
    const bars = input.split(" ").map(Number)
    let best = 0
    for (let i = 0; i < bars.length; i++)
      for (let j = i + 1; j <= bars.length; j++)
        best = Math.max(best, (j - i) * Math.min(...bars.slice(i,j)))
    return best`,
}

describe('Learning Labs', () => {
  it.each(exercises)('checks the examples and test data for $id', item => {
    expect(exercises.filter(e => e.id === item.id)).toHaveLength(1)
    expect(levels).toContain(item.difficulty)
    for (const lang of ['en', 'fr'] as const) {
      expect(labsCopy[lang].topics[item.topic]).toBeTruthy()
      expect(item.title[lang] && item.statement[lang] && item.input[lang]).toBeTruthy()
    }
    expect(item.tests.length).toBeGreaterThan(2)
    for (const [input, expected] of item.tests) {
      const result = evaluate(engine, 'function solve(input){' + solutions[item.id] + '}', input)
      expect(result.error).toBeUndefined()
      expect(matches(result.output, expected)).toBe(true)
    }
  })

  it('passes literal text, separates logs, and starts a fresh context for every input', () => {
    const input = '"\n\\ <test>'
    const code = 'const lines = []; function solve(s){ console.log(typeof globalThis.saved); globalThis.saved = 1; return s }'
    for (let i = 0; i < 2; i++) expect(evaluate(engine, code, input)).toEqual({ output: input, logs: 'undefined' })
    expect(evaluate(engine, 'function solve(){return [typeof fetch, typeof document, typeof postMessage].join(",")}', '').output)
      .toBe('undefined,undefined,undefined')
  })
  it('reports syntax and runtime errors', () => {
    expect(evaluate(engine, 'function solve( {', '').error).toContain('SyntaxError')
    expect(evaluate(engine, 'function solve(){throw Error("oops")}', '').error).toContain('oops')
  })
  it('interrupts infinite loops and permits a fresh attempt', () => {
    expect(evaluate(engine, 'function solve(){while(true){}}', '').timeout).toBe(true)
    expect(evaluate(engine, 'function solve(){return 42}', '').output).toBe('42')
  })
})
