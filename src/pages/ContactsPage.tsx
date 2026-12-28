import { CalendarDays, Mail, Phone } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { usePortfolio } from '../app/i18n'
import { profile } from '../data/portfolio'
import { Brand } from '../features/content/Brand'
import { ContactForm } from '../features/content/ContactForm'
import { appsScriptEndpoint } from '../lib/appsScript'

export default function ContactsPage() {
  const { t, language, copy } = usePortfolio()
  const [params] = useSearchParams()
  const [topic, subject] = Object.entries(copy.contactTopics).find(([id]) => id === params.get('topic')) ?? ['']
  const mailto = 'mailto:' + profile.email + (subject ? '?subject=' + encodeURIComponent(subject) : '')

  return (
    <div className="contact-layout">
      {appsScriptEndpoint && (
        <section className="contact-form-panel">
          <h2 className="mb-f21">{copy.formTitle}</h2>
          <ContactForm key={topic} initialTopic={topic} />
        </section>
      )}

      <section className="contact-direct">
        <h2 className="mb-f13">{t('contact.directContactLabel')}</h2>
        <a className="text-link" href={mailto}>
          <Mail size={18} aria-hidden="true" />{profile.email}
        </a>
        {appsScriptEndpoint && (
          <Link className="text-link" to="/booking">
            <CalendarDays size={18} aria-hidden="true" />{copy.bookingAction}
          </Link>
        )}
        <div className="my-f13 border-y border-(--line) py-f8">
          {profile.phones.map(({ href, label, number }) => (
            <a key={href} href={href} className="flex min-h-11 flex-wrap items-center justify-between gap-x-f13 py-f5 text-sm">
              <span className="flex items-center gap-f8 text-(--muted)">
                <Phone size={16} aria-hidden="true" />{label[language]}
              </span>
              <span className="whitespace-nowrap font-medium">{number}</span>
            </a>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-f21">
          <a className="text-link" href={profile.linkedInUrl} target="_blank" rel="noreferrer"><Brand name="LinkedIn" />LinkedIn</a>
          <a className="text-link" href={profile.githubUrl} target="_blank" rel="noreferrer"><Brand name="GitHub" />GitHub</a>
        </div>
      </section>
    </div>
  )
}
