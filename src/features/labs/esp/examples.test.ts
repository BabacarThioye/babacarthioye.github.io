/// <reference types="node" />
import { once } from 'node:events'
import { Worker } from 'node:worker_threads'
import type { WorkerRequest, WorkerResponse } from 'algo-interpreter'
import { expect, it } from 'vitest'
import examples from './examples.json'
import { toTestCase } from './cases'
import { displayReport } from './output'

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
