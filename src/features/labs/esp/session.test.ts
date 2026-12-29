import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Diagnostic, WorkerRequest } from 'algo-interpreter'
import { markerRange, readCases, toTestCase } from './cases'
import { createSessionClient } from './session'

function setup() {
  const update = vi.fn()
  const workers: FakeWorker[] = []
  class FakeWorker {
    onmessage!: (event: { data: unknown }) => void
    onerror!: () => void
    postMessage = vi.fn<(request: WorkerRequest) => void>()
    terminate = vi.fn()
    constructor() { workers.push(this) }
    result(status: string) {
      const id = this.postMessage.mock.calls[0][0].id
      this.onmessage({ data: { id, type: 'result', result: { status, executionTimeMs: 200 } } })
    }
  }
  vi.stubGlobal('Worker', FakeWorker)
  vi.useFakeTimers()
  return { client: createSessionClient(update), workers, update }
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('ESP worker client', () => {
  it('pauses timers during input and resumes once with the literal new value', () => {
    const { client, workers, update } = setup()
    client.start('source')
    const worker = workers[0]
    worker.result('waiting-input')
    vi.advanceTimersByTime(60000)
    expect(worker.terminate).not.toHaveBeenCalled()
    client.resume('  une chaîne ')
    client.resume('duplicate')
    expect(worker.postMessage).toHaveBeenCalledTimes(2)
    expect(worker.postMessage).toHaveBeenLastCalledWith({
      type: 'resume', id: worker.postMessage.mock.calls[0][0].id, inputs: ['  une chaîne '],
    })
    vi.advanceTimersByTime(3800)
    expect(worker.terminate).toHaveBeenCalledOnce()
    expect(update).toHaveBeenLastCalledWith({ phase: 'timeout' })
  })

  it('stops busy workers, ignores stale replies and cleans up on unmount', () => {
    const { client, workers, update } = setup()
    client.start('first')
    client.stop()
    expect(workers[0].terminate).toHaveBeenCalledOnce()
    expect(update).toHaveBeenLastCalledWith({ phase: 'stopped' })
    client.start('second')
    workers[0].result('completed')
    workers[1].onmessage({ data: { id: 'old', type: 'result' } })
    expect(update).toHaveBeenLastCalledWith({ phase: 'running' })
    client.dispose()
    expect(workers[1].terminate).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('routes test cases to the worker and releases it after validation', () => {
    const { client, workers, update } = setup()
    const cases = [toTestCase({ input: '5\n 8 ', expected: '13\n' }, 0)]
    expect(cases[0]).toEqual({ name: '1', inputs: ['5', ' 8 '], expectedOutputText: '13\n' })
    client.start('test', cases)
    const worker = workers[0]
    const request = worker.postMessage.mock.calls[0][0]
    expect(request).toMatchObject({ type: 'validate', cases })
    const result = { passed: 0, skipped: 1, total: 1 }
    worker.onmessage({ data: { id: request.id, type: 'validation', result } })
    expect(update).toHaveBeenLastCalledWith({ phase: 'validation', result })
    expect(worker.terminate).toHaveBeenCalledOnce()
  })

  it('converts source positions in UTF-16 and retains zero-length markers', () => {
    const code = 'Début\n🙂 fin'
    const d = { line: 2, column: 4, endLine: 2, endColumn: 7 } as Diagnostic
    expect(code.slice(...markerRange(code, d))).toBe('fin')
    expect(code.slice(...markerRange(code, { ...d, endColumn: 4 }))).toBe('f')
  })

  it('restores valid test drafts and rejects invalid stored values', () => {
    const cases = [{ input: '', expected: '  \n' }]
    expect(readCases(JSON.stringify(cases), [])).toEqual(cases)
    for (const invalid of ['[', '[]', '[null]', JSON.stringify([{ input: 'x'.repeat(4097), expected: '' }])]) {
      expect(readCases(invalid, cases)).toBe(cases)
    }
  })
})
