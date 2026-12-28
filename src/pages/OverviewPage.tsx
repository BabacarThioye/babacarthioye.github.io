import { usePortfolio } from '../app/i18n'
import { Link } from 'react-router-dom'
import { AcademicTeam } from '../features/content/AcademicTeam'
import { Highlights } from '../features/content/Highlights'
import { ExternalLink } from 'lucide-react'
import { PortfolioMetrics } from '../features/content/PortfolioMetrics'
import { publicAsset } from '../lib/assets'
import { Brand } from '../features/content/Brand'
import { Skills } from '../features/content/Skills'
import { profile } from '../data/portfolio'

export function OverviewPage() {
  const { copy, language } = usePortfolio()
  const academicLinks = [
    [copy.programme, profile.programmeUrl, profile.programme],
    [copy.cotutelle, profile.partnerInstitutionUrl, profile.partnerInstitution],
  ]
  return (
    <>
      <section className="institutional-overview" aria-labelledby="profile-name">
        <div className="institutional-person">
          <img className="profile-portrait" fetchPriority="high"
            src={publicAsset('assets/img/babacar-thioye.png')} alt={copy.photoAlt} />
          <div className="institutional-copy">
            <p className="institutional-role">{copy.role}</p>
            <h2 id="profile-name">Babacar Thioye</h2>
            <div className="thesis-topic">
              <span>{copy.thesisLabel}</span>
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
          <p className="page-eyebrow">{copy.presentationLabel}</p>
          <h2 id="presentation-title">{copy.presentationTitle}</h2>
          <div className="presentation-copy">
            <p>{copy.presentationFirst}</p>
            <p>{copy.presentationLeadership}</p>
            <p>{copy.presentationSecond}</p>
          </div>
          <div className="academic-context">
            {academicLinks.map(([label, url, name]) => (
              <div key={url}>
                <span>{label}</span>
                <a href={url} target="_blank" rel="noreferrer">
                  {name} <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
          <AcademicTeam />
          <div className="presentation-links">
            <a href={profile.institutionUrl} target="_blank" rel="noreferrer">
              {copy.universityLink} <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a href={profile.centreUrl} target="_blank" rel="noreferrer">
              {copy.sntLink} <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a href={profile.githubUrl} target="_blank" rel="noreferrer"><Brand name="GitHub" /> GitHub</a>
            <a href={profile.linkedInUrl} target="_blank" rel="noreferrer"><Brand name="LinkedIn" /> LinkedIn</a>
            <span className="self-center text-sm text-(--ink-soft)">{copy.languages}</span>
          </div>
        </section>
        <Highlights />
        <Skills />
      </div>
    </>
  )
}
