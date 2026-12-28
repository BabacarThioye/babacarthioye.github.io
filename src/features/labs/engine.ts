import variant from '@jitl/quickjs-singlefile-browser-release-sync'
import { newQuickJSWASMModuleFromVariant, shouldInterruptAfterDeadline } from 'quickjs-emscripten-core'

export const createEngine = () => newQuickJSWASMModuleFromVariant(variant)
type Engine = Awaited<ReturnType<typeof createEngine>>
export type Result = { output: string; logs: string; error?: string; timeout?: boolean }

// QuickJS creates a fresh context for each case. No browser objects cross into it.
export function evaluate(engine: Engine, code: string, input: string): Result {
  const script = `"use strict";
const lines = [], answer = ((console) => {
${code}
return solve(${JSON.stringify(input)});
})({ log(...args) { if (lines.length < 20) lines.push(args.join(" ").slice(0, 256)) } });
JSON.stringify([String(answer).slice(0, 4096), lines.join("\\n")])`
  try {
    const raw = engine.evalCode(script, {
      memoryLimitBytes: 16 * 1024 * 1024,
      maxStackSizeBytes: 512 * 1024,
      shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 1000),
    })
    if (typeof raw !== 'string' || raw.length > 65536) throw Error('Invalid result')
    const [output, logs] = JSON.parse(raw)
    if (typeof output !== 'string' || typeof logs !== 'string') throw Error('Invalid result')
    return { output, logs }
  } catch (reason) {
    const e = reason as { name?: string; message?: string; stack?: string } | null
    const location = typeof e?.stack === 'string' && e.stack.match(/eval\.js:(\d+):/)
    const line = location ? ' (solve.js:' + Math.max(1, Number(location[1]) - 2) + ')' : ''
    const message = typeof e?.message === 'string' ? e.message : typeof reason === 'string' ? reason : 'Execution error'
    const name = typeof e?.name === 'string' ? e.name + ': ' : ''
    return { output: '', logs: '', error: (name + message).slice(0, 500) + line, timeout: message === 'interrupted' }
  }
}
