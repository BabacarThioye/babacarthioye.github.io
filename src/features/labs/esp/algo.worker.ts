import { installWorker } from 'algo-interpreter/worker'
import { displayReport, displayResult } from './output'

installWorker({
  addEventListener: (_, listener) => self.addEventListener('message', listener),
  postMessage(message) {
    if (message.type === 'result') message.result = displayResult(message.result)
    if (message.type === 'validation') message.result = displayReport(message.result)
    self.postMessage(message)
  },
})
