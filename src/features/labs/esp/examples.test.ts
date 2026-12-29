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
