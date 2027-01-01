import { useState } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Copy, Mail, Phone } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useClipboard } from '../app/useClipboard'
import { usePortfolio } from '../app/i18n'
import { profile } from '../data/portfolio'
import { Brand } from '../features/content/Brand'
import { contactCopy } from '../features/content/contactCopy'
import { ContactForm } from '../features/content/ContactForm'
import { appsScriptEndpoint } from '../lib/appsScript'
import portrait from '../assets/babacar-thioye.webp'
import '../styles/forms.css'
import '../styles/contact.css'

function EmailRow({ href }: { href: string }) {
  const { language } = usePortfolio()
  const contact = contactCopy[language]
  const { feedback, copyText, reset } = useClipboard(profile.email)

  return (
    <div className="flex flex-wrap items-center gap-x-f5">
      <a className="contact-channel min-w-0 flex-1 text-(--accent-strong)" href={href}>
        <Mail size={20} aria-hidden="true" />
        <span><small>{contact.email}</small>{profile.email}</span>
      </a>
      <button type="button" className="grid size-11 shrink-0 place-items-center rounded-button text-(--accent-strong) hover:bg-(--accent-soft)"
        title={contact.copyEmail} aria-label={contact.copyEmail} onClick={copyText} onBlur={reset}>
        {feedback === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      </button>
      <span role="status" className={feedback === 'copyError' ? 'w-full text-sm text-(--danger)' : 'sr-only'}>
        {feedback && contact[feedback]}
      </span>
    </div>
  )
}

export default function ContactsPage() {
  const [params] = useSearchParams()
  const { copy } = usePortfolio()
  const id = params.get('topic')
  const initialTopic = id && Object.hasOwn(copy.contactTopics, id) ? id : ''
  return <ContactDetails key={initialTopic} initialTopic={initialTopic} />
}

function ContactDetails({ initialTopic }: { initialTopic: string }) {
  const { language, copy } = usePortfolio()
  const [topic, setTopic] = useState(initialTopic)
  const subject = Object.entries(copy.contactTopics).find(([id]) => id === topic)?.[1]
  const mailto = 'mailto:' + profile.email + (subject ? '?subject=' + encodeURIComponent(subject) : '')

  return (
    <div className="contact-layout">
      <section className="contact-direct" aria-labelledby="contact-name-heading">
        <header className="contact-profile">
          <img className="profile-portrait" src={portrait} width="460" height="659" alt={copy.photoAlt} />
          <div>
            <h2 id="contact-name-heading">{profile.name}</h2>
            <p className="mt-f3 text-sm leading-snug">{copy.role}</p>
            <div className="mt-f8 flex flex-wrap items-center gap-x-f8 text-sm font-semibold text-(--accent-strong)">
              <a href={profile.centreUrl} target="_blank" rel="noreferrer" title={copy.universityLink}>SnT · Uni.lu</a>
              <span className="font-normal text-(--muted)" aria-hidden="true">/</span>
              <a href={profile.partnerInstitutionUrl} target="_blank" rel="noreferrer" title={profile.partnerInstitution}>ESP · UCAD</a>
            </div>
          </div>
        </header>
        <div className="contact-channels">
          <EmailRow href={mailto} />
          {profile.phones.map(({ label, number }) => (
            <a key={number} href={'tel:' + number.replaceAll(' ', '')} className="contact-channel tabular-nums">
              <Phone size={20} aria-hidden="true" />
              <span><small>{label[language]}</small>{number}</span>
            </a>
          ))}
          <div className="flex flex-wrap gap-x-f21 border-t border-(--line) pt-f8">
            {Object.entries({ LinkedIn: profile.linkedInUrl, GitHub: profile.githubUrl }).map(([name, href]) => (
              <a key={name} className="text-link" href={href} target="_blank" rel="noreferrer">
                <Brand name={name} />{name}<ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
          {appsScriptEndpoint && (
            <Link className="text-link mt-f8 justify-center rounded-button bg-(--accent-soft) px-f13" to="/booking">
              <CalendarDays size={18} aria-hidden="true" />{copy.bookingAction}<ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      {appsScriptEndpoint && (
        <section className="contact-form-panel">
          <h2 className="mb-f21">{contactCopy[language].formTitle}</h2>
          <ContactForm topic={topic} subject={subject} onTopicChange={setTopic}
            onReset={() => setTopic(initialTopic)} />
        </section>
      )}
    </div>
  )
}
