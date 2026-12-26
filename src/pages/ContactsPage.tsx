import { Building2, ExternalLink, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Brand } from '../features/content/Brand'
import { profile } from '../data/portfolio'
import { ContactForm } from '../features/content/ContactForm'
import { SectionLayout } from '../features/content/SectionLayout'

export function ContactsPage() {
  const { t, i18n } = useTranslation()

  return (
    <SectionLayout section="contacts">
      {(copy) => (
        <div className="contact-layout">
          <section className="contact-intro">
            <p className="page-eyebrow">{copy.available}</p>
            <h3>{copy.contactTitle}</h3>
            <p>{copy.contactLead}</p>

            <div className="contact-direct">
              <p>{t('contact.directContactLabel')}</p>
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
              <a className="contact-method contact-linkedin" href={profile.linkedInUrl} target="_blank" rel="noreferrer">
                <Brand name="LinkedIn" />
                <span>
                  <strong>{t('contact.professionalProfileLabel')}</strong>
                  <b>LinkedIn · Babacar Thioye</b>
                </span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <a className="contact-method" href={profile.githubUrl} target="_blank" rel="noreferrer">
                <Brand name="GitHub" />
                <span><strong>GitHub</strong><b>babacarThioye</b></span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <div className="contact-phone-grid">
                {profile.phones.map((phone) => (
                  <a className="contact-method" href={phone.href} key={phone.href}>
                    <Phone size={20} aria-hidden="true" />
                    <span>
                      <strong>{t('contact.phoneLabel')} · {phone.label[i18n.resolvedLanguage === 'fr' ? 'fr' : 'en']}</strong>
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

          <section className="contact-affiliations" aria-labelledby="contact-affiliations-title">
            <div className="contact-affiliations-heading"><p className="page-eyebrow">{copy.affiliationLabel}</p><h3 id="contact-affiliations-title">{t('contact.affiliationsTitle')}</h3></div>
            <div className="contact-affiliation-grid">
              <a className="contact-affiliation" href={profile.institutionUrl} target="_blank" rel="noreferrer"><Building2 size={20} aria-hidden="true" /><span><strong>{copy.affiliationLabel}</strong><b>{t('content.universityLink')}</b></span><ExternalLink size={15} aria-hidden="true" /></a>
              <a className="contact-affiliation" href={profile.centreUrl} target="_blank" rel="noreferrer"><Building2 size={20} aria-hidden="true" /><span><strong>{t('contact.researchCenterLabel')}</strong><b>{profile.centre}</b></span><ExternalLink size={15} aria-hidden="true" /></a>
              <a className="contact-affiliation" href={profile.partnerInstitutionUrl} target="_blank" rel="noreferrer"><Building2 size={20} aria-hidden="true" /><span><strong>{t('contact.cotutelleLabel')}</strong><b>{profile.partnerInstitution}</b></span><ExternalLink size={15} aria-hidden="true" /></a>
            </div>
          </section>
        </div>
      )}
    </SectionLayout>
  )
}
