import type { ExecutionResult, ValidationResult, WorkerRequest, WorkerResponse, TestCase } from 'algo-interpreter'

export type State =
  | { phase: 'idle' | 'running' | 'testing' | 'stopped' | 'timeout' | 'failed' }
  | { phase: 'result'; result: ExecutionResult }
  | { phase: 'validation'; result: ValidationResult }

const limits = { timeoutMs: 3000, maxSteps: 100000, maxSourceLength: 32000, maxOutputBytes: 65536, maxSnapshotBytes: 65536 }
const validation = { ...limits, maxTotalTimeMs: 10000, maxTotalResultBytes: 2 * 1024 * 1024 }

export function createSessionClient(update: (state: State) => void) {
  let worker: Worker | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let id = ''
  let remaining = 0

  function dispose() {
    clearTimeout(timer)
    worker?.terminate()
    worker = undefined
    remaining = 0
  }

  function finish(state: State) {
    dispose()
    update(state)
  }

  function send(message: WorkerRequest, duration: number) {
    update({ phase: message.type === 'validate' ? 'testing' : 'running' })
    timer = setTimeout(() => finish({ phase: 'timeout' }), duration + 1000)
    try {
      worker?.postMessage(message)
    } catch {
      finish({ phase: 'failed' })
    }
  }

  function start(source: string, cases?: TestCase[]) {
    dispose()
    try {
      id = crypto.randomUUID()
      const current = new Worker(new URL('./algo.worker.ts', import.meta.url), {
        type: 'module', name: 'algorithm-engine',
      })
      worker = current
      current.onerror = current.onmessageerror = () => {
        if (worker === current) finish({ phase: 'failed' })
      }
      current.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
        if (worker !== current || data.id !== id) return
        clearTimeout(timer)
        if (data.type === 'protocol-error') return finish({ phase: 'failed' })
        if (data.type === 'validation') return finish({ phase: 'validation', result: data.result })
        const result = data.result
        if (result.status === 'waiting-input') {
          remaining = Math.max(1, limits.timeoutMs - result.executionTimeMs)
          update({ phase: 'result', result })
        } else finish({ phase: 'result', result })
      }
      if (cases) send({ type: 'validate', id, source, cases, options: validation }, validation.maxTotalTimeMs)
      else send({ type: 'start', id, source, options: limits }, limits.timeoutMs)
    } catch {
      finish({ phase: 'failed' })
    }
  }

  return {
    start, dispose,
    stop: () => finish({ phase: 'stopped' }),
    resume(value: string) {
      if (!worker || !remaining) return
      const budget = remaining
      remaining = 0
      send({ type: 'resume', id, inputs: [value] }, budget)
    },
  }
}
