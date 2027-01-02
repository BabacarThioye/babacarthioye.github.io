import type { ExecutionResult, InputRequest, ValidationResult, WorkerRequest, WorkerResponse, TestCase } from 'algo-interpreter'
import { maxSourceLength } from '../limits'
import { acceptsInput } from './input'

export type State =
  | { phase: 'idle' | 'running' | 'testing' | 'stopped' | 'timeout' | 'failed' }
  | { phase: 'result'; result: ExecutionResult; transcript: string }
  | { phase: 'validation'; result: ValidationResult }

const limits = { timeoutMs: 3000, maxSteps: 100000, maxSourceLength, maxOutputBytes: 65536, maxSnapshotBytes: 65536 }
const validation = { ...limits, maxTotalTimeMs: 10000, maxTotalResultBytes: 2 * 1024 * 1024 }

export function createSessionClient(update: (state: State) => void) {
  let worker: Worker | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let id = ''
  let remaining = 0
  let transcript = ''
  let printed = 0
  let prompt: InputRequest | undefined

  function dispose() {
    clearTimeout(timer)
    worker?.terminate()
    worker = undefined
    remaining = 0
    transcript = ''
    printed = 0
    prompt = undefined
  }

  function finish(state: State) {
    dispose()
    update(state)
  }

  function send(message: WorkerRequest, duration: number) {
    // Keep the current line, console and keyboard focus while advancing one step.
    if (message.type !== 'resume' || !message.stepping) {
      update({ phase: message.type === 'validate' ? 'testing' : 'running' })
    }
    timer = setTimeout(() => finish({ phase: 'timeout' }), duration + 1000)
    try {
      worker?.postMessage(message)
    } catch {
      finish({ phase: 'failed' })
    }
  }

  function start(source: string, cases?: TestCase[], stepping = false) {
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
        // Snapshots are cumulative. Keep student inputs out of the graded output.
        transcript += result.outputText.slice(printed)
        printed = result.outputText.length
        const snapshot = { phase: 'result', result, transcript } as const
        if (result.status === 'waiting-input' || result.status === 'paused') {
          prompt = result.inputRequest
          remaining = Math.max(1, limits.timeoutMs - result.executionTimeMs)
          update(snapshot)
        } else finish(snapshot)
      }
      if (cases) send({ type: 'validate', id, source, cases, options: validation }, validation.maxTotalTimeMs)
      else send({ type: 'start', id, source, options: limits, stepping }, limits.timeoutMs)
    } catch {
      finish({ phase: 'failed' })
    }
  }

  return {
    start, dispose,
    startSteps: (source: string) => start(source, undefined, true),
    advance(stepping = true) {
      if (!worker || !remaining || prompt) return
      const budget = remaining
      remaining = 0
      send({ type: 'resume', id, inputs: [], stepping }, budget)
    },
    stop: () => finish({ phase: 'stopped' }),
    resume(value: string) {
      if (!worker || !remaining || !prompt) return
      if (!acceptsInput(prompt.type, value)) return false
      const budget = remaining
      remaining = 0
      transcript += `› ${prompt.name} = ${value}\n`
      send({ type: 'resume', id, inputs: [value] }, budget)
      return true
    },
  }
}
