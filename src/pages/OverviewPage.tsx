import { usePortfolioPreferences } from '../app/preferences'
import { Link } from 'react-router-dom'
import { AcademicTeam } from '../features/content/AcademicTeam'
import { Highlights } from '../features/content/Highlights'
import { ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PortfolioMetrics } from '../features/content/PortfolioMetrics'
import { publicAsset } from '../lib/assets'

import { Brand } from '../features/content/Brand'
import { Skills } from '../features/content/Skills'
import { profile } from '../data/portfolio'

const copy = {
  fr: { role: 'Doctorant en cybersécurité · CTO', institution: 'Université du Luxembourg', photoAlt: 'Portrait de Babacar Thioye', programme: 'Programme doctoral', cotutelle: 'Cotutelle académique' },
  en: { role: 'PhD Researcher in Cybersecurity · CTO', institution: 'University of Luxembourg', photoAlt: 'Portrait of Babacar Thioye', programme: 'Doctoral programme', cotutelle: 'Joint doctoral supervision' },
} as const

export function OverviewPage() {
  const { language } = usePortfolioPreferences()
  const { t: translate } = useTranslation()
  const t = copy[language]
  return (
    <>
      <section className="institutional-overview" aria-labelledby="profile-name">
        <div className="institutional-person">
          <img className="profile-portrait" fetchPriority="high"
            src={publicAsset('assets/img/babacar-thioye.png')} alt={t.photoAlt} />
          <div className="institutional-copy">
            <p className="institutional-role">{t.role}</p>
            <h2 id="profile-name">Babacar Thioye</h2>
            <div className="thesis-topic">
              <span>{translate('content.thesisLabel')}</span>
              <p><Link to="/research">{profile.thesis[language]}</Link></p>
            </div>
          </div>
        </div>
        <a className="unilux-lockup" href={profile.centreUrl} target="_blank" rel="noreferrer">
          <img className="snt-logo snt-logo-light" src={publicAsset('assets/img/SnT_Official_Blue_RGB.png')} alt={profile.centre} />
          <img className="snt-logo snt-logo-dark" src={publicAsset('assets/img/SnT_Official_White_RGB.png')} alt={profile.centre} />
        </a>
      </section>

      <div className="overview-content">
        <PortfolioMetrics />
        <section className="presentation-section" aria-labelledby="presentation-title">
          <p className="page-eyebrow">{translate('content.presentationLabel')}</p>
          <h2 id="presentation-title">{translate('content.presentationTitle')}</h2>
          <div className="presentation-copy">
            <p>{translate('content.presentationFirst')}</p>
            <p>{translate('content.presentationLeadership')}</p>
            <p>{translate('content.presentationSecond')}</p>
          </div>
          <div className="academic-context">
            <div>
              <span>{t.programme}</span>
              <a href={profile.programmeUrl} target="_blank" rel="noreferrer">
                {profile.programme} <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
            <div>
              <span>{t.cotutelle}</span>
              <a href={profile.partnerInstitutionUrl} target="_blank" rel="noreferrer">
                {profile.partnerInstitution} <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
          <AcademicTeam />
          <div className="presentation-links">
            <a href={profile.institutionUrl} target="_blank" rel="noreferrer">
              {t.institution} <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a href={profile.centreUrl} target="_blank" rel="noreferrer">
              {translate('content.sntLink')} <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a href={profile.githubUrl} target="_blank" rel="noreferrer"><Brand name="GitHub" /> GitHub</a>
            <a href={profile.linkedInUrl} target="_blank" rel="noreferrer"><Brand name="LinkedIn" /> LinkedIn</a>
            <span className="self-center text-sm text-(--ink-soft)">{translate('content.languages')}</span>
          </div>
        </section>
        <Highlights />
        <Skills />
      </div>
    </>
  )
}
