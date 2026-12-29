// Node adapter for the same public protocol as the browser Worker.
import { parentPort } from 'node:worker_threads'
import { installWorker } from 'algo-interpreter/worker'

installWorker({
  addEventListener(_, listener) { parentPort.on('message', data => listener({ data })) },
  postMessage(message) { parentPort.postMessage(message) },
})
