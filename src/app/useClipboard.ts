import { useState } from 'react'

export function useClipboard(text: string) {
  const [feedback, setFeedback] = useState<'copied' | 'copyError' | null>(null)

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback('copied')
    } catch {
      setFeedback('copyError')
    }
  }

  return { feedback, copyText, reset: () => setFeedback(null) }
}
