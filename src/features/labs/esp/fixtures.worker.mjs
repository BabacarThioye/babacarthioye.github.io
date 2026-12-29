// Node adapter for the same public protocol as the browser Worker.
import { parentPort } from 'node:worker_threads'
import { compile } from 'algo-interpreter'
import { installWorker } from 'algo-interpreter/worker'

installWorker({
  addEventListener(_, listener) {
    parentPort.on('message', data => {
      if (typeof data === 'string') parentPort.postMessage(compile(data).diagnostics[0] ?? null)
      else listener({ data })
    })
  },
  postMessage(message) { parentPort.postMessage(message) },
})
