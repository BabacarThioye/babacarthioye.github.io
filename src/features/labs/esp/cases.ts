import { maxCaseLength, maxCases } from '../limits'
import type { Diagnostic, TestCase } from 'algo-interpreter'

export type ExampleCase = { input: string; expected: string }

export function readCases(stored: string | null | undefined, fallback: ExampleCase[]): ExampleCase[] {
  if (!stored) return fallback
  try {
    const data = JSON.parse(stored)
    const valid = (value: unknown) => typeof value === 'string' && value.length <= maxCaseLength
    if (Array.isArray(data) && data.length > 0 && data.length <= maxCases &&
        data.every(row => valid(row?.input) && valid(row?.expected))) return data
  } catch {
    // Older or damaged drafts should not prevent opening the editor.
  }
  return fallback
}

export function toTestCase({ input, expected }: ExampleCase, index: number): TestCase {
  return {
    name: String(index + 1),
    inputs: input === '' ? [] : input.split('\n'),
    expectedOutputText: expected,
  }
}

export type SourceRange = Pick<Diagnostic, 'line' | 'column' | 'endLine' | 'endColumn'>

export function markerRange(code: string, diagnostic: SourceRange) {
  const lines = code.split('\n')
  function offset(line: number, column: number) {
    const start = lines.slice(0, line - 1).reduce((sum, text) => sum + text.length + 1, 0)
    return Math.min(code.length, start + column - 1)
  }
  const start = offset(diagnostic.line, diagnostic.column)
  const end = offset(diagnostic.endLine, diagnostic.endColumn)
  return [start, Math.min(code.length, Math.max(start + 1, end))] as const
}
