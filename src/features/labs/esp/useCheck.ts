import { useEffect, useState } from 'react'
import type { Diagnostic } from 'algo-interpreter'

// Each idle draft owns its check. Editing or starting a run cancels even a slow compile.
export function useCheck(code: string, idle: boolean) {
  const [last, setLast] = useState<{ code: string; diagnostic: Diagnostic | null }>()
  useEffect(() => {
    if (!idle || !code.trim()) return
    let worker: Worker | undefined
    const timer = setTimeout(() => {
      worker = new Worker(new URL('./check.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = ({ data }: MessageEvent<Diagnostic | null>) => {
        worker?.terminate()
        setLast({ code, diagnostic: data })
      }
      worker.postMessage(code)
    }, 450)
    return () => {
      clearTimeout(timer)
      worker?.terminate()
    }
  }, [code, idle])
  return idle && last?.code === code ? last.diagnostic : undefined
}
