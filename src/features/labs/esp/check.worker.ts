import { compile } from 'algo-interpreter'

self.onmessage = ({ data }: MessageEvent<string>) => {
  const { diagnostics } = compile(data, { timeoutMs: 1000, maxSourceLength: 32000 })
  self.postMessage(diagnostics[0] ?? null)
}
