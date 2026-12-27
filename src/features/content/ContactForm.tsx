import { useRef, useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { appsScriptEndpoint } from '../../lib/appsScript'
import { sendContact, type ContactStatus } from './contactApi'
import type { ContentCopy } from './pageCopy'

export function ContactForm({ copy }: { copy: ContentCopy }) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<ContactStatus>(appsScriptEndpoint ? 'idle' : 'unavailable')
  const requestId = useRef<string | null>(null)
  const pending = useRef(false)
  const sending = status === 'sending'
  const disabled = sending || !appsScriptEndpoint

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current || disabled) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const value = (key: string) => String(fields.get(key) ?? '').trim()
    const subject = copy.contactTopics[Number(value('subject'))]
    if (!value('name') || !value('message') || !subject || !value('subject')) {
      setStatus('invalid')
      return
    }

    pending.current = true
    setStatus('sending')
    try {
      // Keep the key for an unchanged retry if the response was lost.
      requestId.current ??= crypto.randomUUID()
      const result = await sendContact({
        name: value('name'),
        email: value('email'),
        message: value('message'),
        website: value('website'),
        subject,
        idempotencyKey: requestId.current,
      })
      if (result === 'sent') {
        form.reset()
        requestId.current = null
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
      <form className="contact-form" onSubmit={submit} aria-busy={sending}
        onInput={() => {
          requestId.current = null
          if (appsScriptEndpoint) setStatus('idle')
        }}
      >
        <label htmlFor="contact-name">
          {copy.name}
          <input id="contact-name" name="name" autoComplete="name" maxLength={100} disabled={disabled} required />
        </label>
        <label htmlFor="contact-email">
          {copy.email}
          <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} disabled={disabled} required />
        </label>
        <label htmlFor="contact-subject">
          {copy.subject}
          <select id="contact-subject" name="subject" defaultValue="" disabled={disabled} required>
            <option value="" disabled>{copy.subjectPlaceholder}</option>
            {copy.contactTopics.map((topic, index) => (
              <option key={index} value={index}>{topic}</option>
            ))}
          </select>
        </label>
        <label className="full-width" htmlFor="contact-message">
          {copy.message}
          <textarea id="contact-message" name="message" rows={6} maxLength={4000}
            disabled={disabled} required placeholder={copy.messagePlaceholder} />
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
        <button className="primary-button" type="submit" disabled={disabled}>
          <Send size={18} aria-hidden="true" />
          {sending ? t('contact.sending') : copy.send}
        </button>
      </form>
      {status !== 'idle' && (
        <p className="contact-feedback" data-state={status}
          role={sending || status === 'sent' ? 'status' : 'alert'}>
          {t('contact.' + status)}
        </p>
      )}
    </>
  )
}
