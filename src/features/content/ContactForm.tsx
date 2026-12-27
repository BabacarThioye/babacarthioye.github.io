import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Mail } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { profile } from '../../data/portfolio'
import type { ContentCopy } from './pageCopy'

export function ContactForm({ copy }: { copy: ContentCopy }) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<{ name: string; email: string; message: string; topic: number } | null>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setDraft({
      topic: Number(form.get('subject')),
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      message: String(form.get('message') ?? '').trim(),
    })
  }

  function draftUrl({ topic, name, email, message }: NonNullable<typeof draft>) {
    const subject = t('contact.emailSubjectPrefix') + ' — ' + copy.contactTopics[topic]
    const body = [
      t('contact.senderNameLabel') + ': ' + name,
      t('contact.senderEmailLabel') + ': ' + email,
      '',
      t('contact.messageBodyLabel') + ':',
      message,
    ].join('\n')
    return 'mailto:' + profile.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  }

  return (
    <>
      <form
        className="contact-form"
        onSubmit={submit}
        onInput={() => setDraft(null)}
      >
        <label htmlFor="contact-name">
          {copy.name}
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
          />
        </label>
        <label htmlFor="contact-email">
          {copy.email}
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>
        <label htmlFor="contact-subject">
          {copy.subject}
          <select
            id="contact-subject"
            name="subject"
            defaultValue=""
            required
          >
            <option value="" disabled>
              {copy.subjectPlaceholder}
            </option>
            {copy.contactTopics.map((topic, index) => (
              <option key={index} value={index}>{topic}</option>
            ))}
          </select>
        </label>
        <label className="full-width" htmlFor="contact-message">
          {copy.message}
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            required
            placeholder={copy.messagePlaceholder}
          />
        </label>
        <button className="primary-button" type="submit">
          <Mail size={15} aria-hidden="true" />
          {copy.send}
          <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </form>
      {draft && (
        <div className="contact-draft-notice" role="status">
          <p>{t('contact.draftPrepared')}</p>
          <a className="primary-button" href={draftUrl(draft)}>
            <Mail size={15} aria-hidden="true" />
            {t('contact.openDraft')}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  )
}
