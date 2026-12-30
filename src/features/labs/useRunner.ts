import { useEffect, useRef, useState } from 'react'
import type { Result } from './engine'
import { matches, type Exercise } from './catalog'

type Row = Result & { correct: boolean }

type Phase = 'idle' | 'preparing' | 'running' | 'failed' | 'timeout' | 'stopped' | 'done'

export function useRunner(exercise: Exercise, onSolved: () => void) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [results, setResults] = useState<Row[]>([])
  const [submit, setSubmit] = useState(false)
  const cleanup = useRef<() => void>(() => {})
  useEffect(() => () => cleanup.current(), [])

  function start(code: string, input: string, verify: boolean) {
    cleanup.current()
    setSubmit(verify)
    setResults([])
    setPhase('preparing')
    const inputs = verify ? exercise.tests.map(([value]) => value) : [input]
    const rows: Row[] = []
    try {
      const worker = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
      let timer = window.setTimeout(() => finish('failed'), 15000)
      cleanup.current = () => {
        worker.onmessage = worker.onerror = null
        worker.terminate()
        clearTimeout(timer)
      }
      function finish(state: Phase) {
        cleanup.current()
        setPhase(state)
      }
      worker.onerror = () => finish('failed')
      worker.onmessage = ({ data }: MessageEvent<Result | 'ready' | 'failed'>) => {
        if (data === 'failed') return finish('failed')
        clearTimeout(timer)
        if (data === 'ready') setPhase('running')
        else {
          const correct = verify && !data.error && matches(data.output, exercise.tests[rows.length][1])
          rows.push({ ...data, correct })
          setResults([...rows])
          if (data.timeout) return finish('timeout')
          if (data.error || rows.length === inputs.length) {
            if (rows.every(row => row.correct)) onSolved()
            return finish('done')
          }
        }
        // Independent watchdog, even if the interpreter stops responding.
        timer = window.setTimeout(() => finish('timeout'), 1500)
      }
      worker.postMessage({ code, inputs })
    } catch {
      cleanup.current()
      setPhase('failed')
    }
  }

  return {
    phase, results, submit, start,
    busy: phase === 'preparing' || phase === 'running',
    stop() { cleanup.current(); setPhase('stopped') },
    reset() { setResults([]); setPhase('idle') },
  }
}
