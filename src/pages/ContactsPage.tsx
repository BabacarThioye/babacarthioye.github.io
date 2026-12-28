import { Link, useSearchParams } from 'react-router-dom'
import { appsScriptEndpoint } from '../lib/appsScript'
import { Building2, CalendarDays, ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { usePortfolio } from '../app/i18n'
import { Brand } from '../features/content/Brand'
import { profile } from '../data/portfolio'
import { ContactForm } from '../features/content/ContactForm'

export default function ContactsPage() {
  const { t, language, copy } = usePortfolio()

  const [params] = useSearchParams()
  const [topic, subject] = Object.entries(copy.contactTopics).find(([id]) => id === params.get('topic')) ?? ['']
  const mailto = 'mailto:' + profile.email + (subject ? '?subject=' + encodeURIComponent(subject) : '')
  const affiliations = [
    [profile.institutionUrl, copy.affiliationLabel, copy.universityLink],
    [profile.centreUrl, t('contact.researchCenterLabel'), profile.centre],
    [profile.partnerInstitutionUrl, t('contact.cotutelleLabel'), profile.partnerInstitution],
  ]
  const profiles = [
    [profile.linkedInUrl, 'LinkedIn', t('contact.professionalProfileLabel'), 'LinkedIn · Babacar Thioye'],
    [profile.githubUrl, 'GitHub', 'GitHub', 'babacarThioye'],
  ]

  return (
    <div className="contact-layout">
      <section className="contact-intro">
        <p className="page-eyebrow">{copy.available}</p>
        <h2>{copy.contactTitle}</h2>
        <p>{copy.contactLead}</p>

        <div className="contact-direct">
          <p>{t('contact.directContactLabel')}</p>
          <a
            className="contact-method contact-method-primary"
            href={mailto}
          >
            <Mail size={20} aria-hidden="true" />
            <span>
              <strong>{copy.email}</strong>
              <b>{profile.email}</b>
            </span>
          </a>
          {appsScriptEndpoint && (
            <Link to="/booking" className="contact-method">
              <CalendarDays size={20} aria-hidden="true" />
              <b>{copy.bookingAction}</b>
            </Link>
          )}
          {profiles.map(([url, brand, label, name]) => (
            <a key={url} className="contact-method" href={url} target="_blank" rel="noreferrer">
              <Brand name={brand} />
              <span><strong>{label}</strong><b>{name}</b></span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          ))}
          <div className="contact-phone-grid">
            {profile.phones.map((phone) => (
              <a className="contact-method" href={phone.href} key={phone.href}>
                <Phone size={20} aria-hidden="true" />
                <span>
                  <strong>{t('contact.phoneLabel')} · {phone.label[language]}</strong>
                  <b>{phone.number}</b>
                </span>
              </a>
            ))}
          </div>
          <div className="contact-location">
            <MapPin size={18} aria-hidden="true" />
            <span><strong>{copy.locationLabel}</strong>{t('contact.locationDescription')}</span>
          </div>
        </div>
      </section>

      <section className="contact-form-panel">
        <div>
          <MessageSquare size={20} aria-hidden="true" />
          <h2>{copy.formTitle}</h2>
          <p>{appsScriptEndpoint ? copy.contactText : t('contact.unavailable')}</p>
        </div>
        {appsScriptEndpoint ? <ContactForm key={topic} initialTopic={topic} /> : <a className="primary-button" href={mailto}>
          <Mail size={18} aria-hidden="true" />{subject ?? profile.email}
        </a>}
      </section>

      <section className="contact-affiliations" aria-labelledby="contact-affiliations-title">
        <div className="contact-affiliations-heading">
          <p className="page-eyebrow">{copy.affiliationLabel}</p>
          <h2 id="contact-affiliations-title">{t('contact.affiliationsTitle')}</h2>
        </div>
        <div className="contact-affiliation-grid">
          {affiliations.map(([url, label, name]) => (
            <a key={url} className="contact-affiliation" href={url} target="_blank" rel="noreferrer">
              <Building2 size={20} aria-hidden="true" />
              <span><strong>{label}</strong><b>{name}</b></span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
