/// <reference types="node" />
import { once } from 'node:events'
import { Worker } from 'node:worker_threads'
import type { WorkerRequest, WorkerResponse } from 'algo-interpreter'
import { expect, it } from 'vitest'
import examples from './examples.json'
import { markerRange, toTestCase } from './cases'
import { explain } from './diagnostics'
import { displayReport } from './output'

it('explains live compiler errors, locates them and clears the result after correction without running Saisir', async () => {
  const worker = new Worker(new URL('./fixtures.worker.mjs', import.meta.url))
  async function check(source: string) {
    const reply = once(worker, 'message')
    worker.postMessage(source)
    return (await reply)[0]
  }
  try {
    const code = 'Algorithme Essai\nVariables âge : entier\nDébut\n    Saisir âge\n    Si âge >= 18 Alors\n        Afficher âge\n    FinSi\nFin'
    const typo = code.replace('Afficher âge', 'Afficher age')
    const d = await check(typo)
    expect(d).toMatchObject({ code: 'SEM_UNDECLARED', line: 6, column: 18 })
    expect(typo.slice(...markerRange(typo, d))).toBe('age')
    expect(explain(d, typo).suggestion).toContain('age : entier')
    for (const token of ['Alors', 'FinSi']) {
      const missing = code.replace(token, '')
      expect(explain(await check(missing), missing).suggestion).toContain(token)
    }
    expect(await check(code)).toBeNull()
  } finally {
    await worker.terminate()
  }
})

it('runs the ESP examples with the packaged engine and requests a new integer after a negative factorial input', async () => {
  const worker = new Worker(new URL('./fixtures.worker.mjs', import.meta.url))
  async function send(request: WorkerRequest): Promise<WorkerResponse> {
    const reply = once(worker, 'message')
    worker.postMessage(request)
    return (await reply)[0]
  }
  try {
    for (const { id, source, cases } of examples) {
      const response = await send({ type: 'validate', id, source, cases: cases.map(toTestCase) })
      if (response.type !== 'validation') throw Error('Expected validation result')
      expect(displayReport(response.result), id).toMatchObject({ passed: cases.length, success: true })
    }
    const program = examples.find(item => item.id === 'factorielle')!
    const id = program.id
    const prompt = await send({ type: 'start', id, source: program.source, inputs: ['-2'] })
    expect(prompt).toMatchObject({ result: {
      status: 'waiting-input', inputRequest: { type: 'entier', name: 'nombre' },
      outputs: [expect.stringContaining('négatif')],
    } })
    const done = await send({ type: 'resume', id, inputs: ['0'] })
    expect(done).toMatchObject({ result: { status: 'completed', outputs: [expect.any(String), 'La factorielle de 0 est 1'] } })
  } finally {
    await worker.terminate()
  }
})

it('steps through real branches, nested calls and loop iterations without replaying outputs', async () => {
  const worker = new Worker(new URL('./fixtures.worker.mjs', import.meta.url))
  async function send(request: WorkerRequest) {
    const reply = once(worker, 'message')
    worker.postMessage(request)
    const [response] = await reply as [WorkerResponse]
    if (response.type !== 'result') throw Error('Expected execution result')
    return response.result
  }
  try {
    for (const { id, source, cases } of examples) {
      for (const test of cases) {
        const inputs = [...toTestCase(test, 0).inputs!]
        const normal = await send({ type: 'start', id, source, inputs })
        let result = await send({ type: 'start', id, source, stepping: true })
        const lines: number[] = []
        const products = []
        let actions = 0
        while (result.next || result.inputRequest) {
          if (++actions > 100) throw Error('Unexpected repeated pause')
          if (result.next) {
            lines.push(result.next.line)
            if (result.next.scope === 'factorielle' && result.next.line === 7) products.push(result.variables.facto)
          }
          result = await send({ type: 'resume', id, inputs: result.inputRequest ? [inputs.shift()!] : [] })
        }
        expect(result, id).toMatchObject({
          status: 'completed', outputs: normal.outputs, variables: normal.variables,
          steps: normal.steps, consumedInputs: normal.consumedInputs,
        })
        if (id === 'somme') expect(lines).toEqual([5, 6, 7])
        if (id === 'factorielle' && test.input === '5') expect(products).toEqual([1, 1, 2, 6, 24])
        if (id === 'factorielle' && test.input.startsWith('-')) expect(lines.slice(0, 6)).toEqual([15, 16, 17, 18, 20, 16])
      }
    }
    const id = 'loop'
    const source = 'Algorithme Essai\nDébut\nAfficher "A"\nTant que VRAI Faire\nFinTQ\nFin'
    await send({ type: 'start', source, id, stepping: true, options: { maxSteps: 30 } })
    for (let i = 0; i < 3; i++) {
      expect(await send({ type: 'resume', id, inputs: [] })).toMatchObject({ next: { line: 4 }, outputs: ['A'] })
    }
    expect(await send({ type: 'resume', id, inputs: [], stepping: false })).toMatchObject({
      status: 'limit-exceeded', outputs: ['A'], diagnostics: [{ code: 'LIM_STEPS' }],
    })
  } finally {
    await worker.terminate()
  }
})
