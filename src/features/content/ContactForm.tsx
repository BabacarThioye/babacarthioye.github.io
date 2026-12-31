import { useRef, useState, type FormEvent } from 'react'
import { ChevronDown, Send } from 'lucide-react'
import { usePortfolio } from '../../app/i18n'
import { contactCopy } from './contactCopy'
import { sendContact, type ContactStatus } from './contactApi'

export function ContactForm({ topic, subject, onTopicChange, onReset }: {
  topic: string; subject?: string
  onTopicChange: (topic: string) => void; onReset: () => void
}) {
  const { language, copy } = usePortfolio()
  const contact = contactCopy[language]
  const [status, setStatus] = useState<ContactStatus>('idle')
  const [missingTopic, setMissingTopic] = useState(false)
  const attempt = useRef<{ idempotencyKey: string; subject: string } | null>(null)
  const pending = useRef(false)
  const sending = status === 'sending'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current || sending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const value = (key: string) => String(fields.get(key) ?? '').trim()
    if (!value('name') || !value('message') || !subject) {
      setStatus('invalid')
      return
    }

    pending.current = true
    setStatus('sending')
    try {
      // Keep the key for an unchanged retry if the response was lost.
      attempt.current ??= { idempotencyKey: crypto.randomUUID(), subject }
      const result = await sendContact({
        name: value('name'),
        email: value('email'),
        message: value('message'),
        website: value('website'),
        ...attempt.current,
      })
      if (result === 'sent') {
        form.reset()
        attempt.current = null
      }
      setStatus(result)
    } catch {
      setStatus('failed')
    } finally {
      pending.current = false
    }
  }

  return (
    <>
      <form className="contact-form" onSubmit={submit} onReset={onReset} aria-busy={sending}
        onInput={() => {
          attempt.current = null
          setStatus('idle')
        }}
      >
        <label htmlFor="contact-name">
          {contact.name}
          <input id="contact-name" name="name" autoComplete="name" maxLength={100} disabled={sending} required />
        </label>
        <label htmlFor="contact-email">
          {contact.email}
          <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} disabled={sending} required />
        </label>
        <div className="full-width grid gap-f8">
          <label htmlFor="contact-subject">{contact.subject}</label>
          <div className="relative">
            <select id="contact-subject" name="subject" value={topic} disabled={sending} required
              aria-invalid={missingTopic || undefined} aria-describedby={missingTopic ? 'topic-error' : undefined}
              onInvalid={() => setMissingTopic(true)}
              onChange={event => {
                setMissingTopic(false)
                onTopicChange(event.target.value)
              }}>
              <option value="" disabled hidden>{contact.subjectPlaceholder}</option>
              {Object.entries(copy.contactTopics).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true"
              className="pointer-events-none absolute end-f13 top-1/2 -translate-y-1/2" />
          </div>
          {missingTopic && <span id="topic-error" className="text-sm text-(--danger)">{contact.missingTopic}</span>}
        </div>
        <label className="full-width" htmlFor="contact-message">
          {contact.message}
          <textarea id="contact-message" name="message" rows={4} maxLength={4000}
            disabled={sending} required />
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
        <button className="primary-button" type="submit" disabled={sending}>
          <Send size={18} aria-hidden="true" />
          {sending ? contact.sending : contact.send}
        </button>
      </form>
      {status !== 'idle' && (
        <p className="contact-feedback" data-state={status}
          role={sending || status === 'sent' ? 'status' : 'alert'}>
          {contact[status]}
        </p>
      )}
    </>
  )
}
