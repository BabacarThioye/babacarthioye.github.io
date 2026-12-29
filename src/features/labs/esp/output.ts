import type { ExecutionResult, ValidationResult } from 'algo-interpreter'

// Each fragment is one Afficher, even when it contains several arguments.
export function outputLines(outputs: string[]) {
  return outputs.map(text => text.endsWith('\n') ? text : text + '\n').join('')
}

export function displayResult(result: ExecutionResult) {
  return { ...result, outputText: outputLines(result.outputs) }
}

export function firstDifference(expected: string, actual: string) {
  let index = 0
  while (index < expected.length && expected[index] === actual[index]) index++
  const lines = expected.slice(0, index).split('\n')
  return { line: lines.length, column: lines[lines.length - 1].length + 1 }
}

// The engine compares raw concatenated fragments. Grade the same lines as the console.
export function displayReport(report: ValidationResult): ValidationResult {
  const cases = report.cases.map(row => {
    const actual = displayResult(row.actual)
    if (row.expectedOutputText === undefined || actual.status !== 'completed') return { ...row, actual }
    const expected = row.expectedOutputText
    const passed = actual.outputText === expected ||
      (expected !== '' && !expected.endsWith('\n') && actual.outputText === expected + '\n')
    return { ...row, actual, passed, message: passed ? 'Test réussi.' : 'Sortie différente du résultat attendu.' }
  })
  const passed = cases.filter(row => row.passed).length
  return { ...report, cases, passed, failed: cases.length - passed, success: passed === report.total }
}
