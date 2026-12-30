import { compile } from 'algo-interpreter'
import { installWorker } from 'algo-interpreter/worker'
import { maxSourceLength } from '../limits'
import { displayReport, displayResult } from './output'

installWorker({
  addEventListener: (_, listener) => self.addEventListener('message', event => {
    // Draft checks send plain source. Only structured requests can start a session.
    if (typeof event.data !== 'string') return listener(event)
    const { diagnostics } = compile(event.data, { timeoutMs: 1000, maxSourceLength })
    self.postMessage(diagnostics[0] ?? null)
  }),
  postMessage(message) {
    if (message.type === 'result') message.result = displayResult(message.result)
    if (message.type === 'validation') message.result = displayReport(message.result)
    self.postMessage(message)
  },
})
