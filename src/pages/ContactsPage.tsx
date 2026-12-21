import { Building2, ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { profile } from '../data/portfolio'
import { ContactForm } from '../features/content/ContactForm'
import { SectionLayout } from '../features/content/SectionLayout'

export function ContactsPage() {
  const { t } = useTranslation()

  return (
    <SectionLayout section="contacts">
      {(copy) => (
        <div className="contact-layout">
          <section className="contact-intro">
            <p className="page-eyebrow">{copy.available}</p>
            <h3>{copy.contactTitle}</h3>
            <p>{copy.contactLead}</p>

            <div className="contact-methods">
              <a
                className="contact-method contact-method-primary"
                href={`mailto:${profile.email}`}
              >
                <Mail size={20} aria-hidden="true" />
                <span>
                  <strong>{copy.email}</strong>
                  <b>{profile.email}</b>
                </span>
              </a>
              {profile.phones.map((phone) => (
                <a className="contact-method" href={phone.href} key={phone.href}>
                  <Phone size={20} aria-hidden="true" />
                  <span>
                    <strong>{t('contact.phoneLabel')} · {phone.label}</strong>
                    <b>{phone.number}</b>
                  </span>
                </a>
              ))}
              <div className="contact-method">
                <MapPin size={20} aria-hidden="true" />
                <span>
                  <strong>{copy.locationLabel}</strong>
                  <b>{t('contact.locationDescription')}</b>
                </span>
              </div>
              <a
                className="contact-method"
                href={profile.institutionUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Building2 size={20} aria-hidden="true" />
                <span>
                  <strong>{copy.affiliationLabel}</strong>
                  <b>{profile.institution}</b>
                </span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <a className="contact-method" href={profile.partnerInstitutionUrl} target="_blank" rel="noreferrer">
                <Building2 size={20} aria-hidden="true" />
                <span>
                  <strong>{t('contact.cotutelleLabel')}</strong>
                  <b>{profile.partnerInstitution}</b>
                </span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <a
                className="contact-method"
                href={profile.centreUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Building2 size={20} aria-hidden="true" />
                <span>
                  <strong>{t('contact.researchCenterLabel')}</strong>
                  <b>{profile.centre}</b>
                </span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>

            <div className="contact-topics">
              <p>{copy.contactTopicsTitle}</p>
              <div>
                {copy.contactTopics.map((topic) => (
                  <span key={topic}>{topic}</span>
                ))}
              </div>
            </div>
          </section>

          <section className="contact-form-panel">
            <div>
              <MessageSquare size={20} aria-hidden="true" />
              <h3>{copy.formTitle}</h3>
              <p>{copy.contactText}</p>
            </div>
            <ContactForm copy={copy} />
          </section>
        </div>
      )}
    </SectionLayout>
  )
}
