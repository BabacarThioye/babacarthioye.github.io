import { usePortfolio } from '../app/i18n'
import { Link } from 'react-router-dom'
import { AcademicTeam } from '../features/content/AcademicTeam'
import { Highlights } from '../features/content/Highlights'
import { ArrowRight, ArrowUpRight, BookOpen, ExternalLink, GraduationCap, Landmark } from 'lucide-react'
import { PortfolioMetrics } from '../features/content/PortfolioMetrics'
import { publicAsset } from '../lib/assets'
import { Brand } from '../features/content/Brand'
import { Skills } from '../features/content/Skills'
import { featuredResearch } from '../data/career'
import { profile } from '../data/portfolio'

function FeaturedResearch() {
  const { copy, language } = usePortfolio()
  return (
    <section aria-labelledby="featured-research">
      <h2 id="featured-research">{copy.researchProjects}</h2>
      <div className="paired-grid">
        {featuredResearch.map(({ title, status, objective, context, to }) => {
          const thesis = to === '/research'
          const Icon = thesis ? GraduationCap : BookOpen
          return (
            <article key={title.en} className="work-card flex flex-col">
              <span><Icon size={18} aria-hidden="true" />{status[language]} · {context}</span>
              <h3>{title[language]}</h3>
              <p className="mb-f13">{objective[language]}</p>
              <Link className="text-link mt-auto self-start" to={to}>
                {thesis ? copy.researchIntro : copy.viewPublication} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function OverviewPage() {
  const { copy, language } = usePortfolio()
  const academicLinks = [
    { label: copy.programme, url: profile.programmeUrl, name: profile.programme, Icon: GraduationCap },
    { label: copy.cotutelle, url: profile.partnerInstitutionUrl, name: profile.partnerInstitution, Icon: Landmark },
  ]
  return (
    <>
      <section className="institutional-overview" aria-labelledby="profile-name">
        <div className="institutional-person">
          <img className="profile-portrait" fetchPriority="high"
            src={publicAsset('assets/img/babacar-thioye.png')} alt={copy.photoAlt} />
          <div className="institutional-copy">
            <p className="institutional-role">{copy.role}</p>
            <h1 id="profile-name">Babacar Thioye</h1>
            <div className="thesis-topic">
              <span>{copy.thesisLabel} <ArrowUpRight size={16} className="inline text-(--accent-strong)" aria-hidden="true" /></span>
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
        <FeaturedResearch />
        <section className="presentation-section" aria-labelledby="presentation-title">
          <div className="profile-summary">
            <div>
              <p className="page-eyebrow">{copy.presentationLabel}</p>
              <h2 id="presentation-title">{copy.presentationTitle}</h2>
              <div className="presentation-copy">
                <p>{copy.presentationFirst}</p>
                <p>{copy.presentationLeadership}</p>
                <p>{copy.presentationSecond}</p>
              </div>
            </div>
            <div className="academic-context">
              {academicLinks.map(({ label, url, name, Icon }) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  <Icon size={22} aria-hidden="true" />
                  <span>{label}</span>
                  <strong>{name} <ExternalLink size={14} className="inline" aria-hidden="true" /></strong>
                </a>
              ))}
            </div>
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
