import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, FolderKanban, GraduationCap } from 'lucide-react'
import { usePortfolioPreferences } from '../app/preferences'
import { profile, researchAreas } from '../data/portfolio'
import { AcademicTeam } from '../features/content/AcademicTeam'
import { SectionLayout } from '../features/content/SectionLayout'

export function ResearchPage() {
  const { language } = usePortfolioPreferences()
  return (
    <SectionLayout section="research">
      {copy => <>
        <section className="research-focus">
          <p className="page-eyebrow"><GraduationCap size={20} aria-hidden="true" />{copy.thesisLabel} · {profile.programme}</p>
          <h3>{profile.thesis[language]}</h3>
          <div className="flex flex-wrap gap-x-f21">
            <Link to="/awards" className="text-link">{copy.awards[0]} <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/projects?category=research" className="text-link">
              <FolderKanban size={16} aria-hidden="true" /> {copy.researchProjects}
            </Link>
          </div>
          <AcademicTeam />
        </section>
        <h3 className="content-label">{copy.researchIntro}</h3>
        <div className="area-grid">
          {researchAreas.map((item, index) => {
            const [area, description] = item[language]
            return (
              <article className="area-card" key={area}>
                <span>0{index + 1}</span>
                <h3>{area}</h3>
                <p>{description}</p>
              </article>
            )
          })}
        </div>
        <div className="research-callout">
          <BookOpen size={20} aria-hidden="true" />
          <div>
            <h3>{copy.researchCallout}</h3>
            <p>{copy.researchCalloutText}</p>
            <Link to="/publications" className="text-link">{copy.viewPublication} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </>}
    </SectionLayout>
  )
}
