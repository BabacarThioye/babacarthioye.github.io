import { createEngine, evaluate } from './engine'

self.onmessage = async ({ data }: MessageEvent<{ code: string; inputs: string[] }>) => {
  try {
    const engine = await createEngine()
    self.postMessage('ready')
    for (const input of data.inputs) {
      const result = evaluate(engine, data.code, input)
      self.postMessage(result)
      if (result.error) break
    }
  } catch {
    self.postMessage('failed')
  }
}
