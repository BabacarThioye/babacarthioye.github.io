import { ShieldCheck } from 'lucide-react'
import { usePortfolioPreferences } from '../../app/preferences'
import { summerSchools } from '../../data/teachingCourses'
import { Timeline } from './Timeline'
import type { ContentCopy } from './pageCopy'

export function TeachingCourseCatalog({ copy }: { copy: ContentCopy }) {
  const { language } = usePortfolioPreferences()
  return (
    <>
      <Timeline kind="teaching" />
      <section aria-labelledby="summer-schools">
        <p className="page-eyebrow">{copy.instructor}</p>
        <h2 id="summer-schools" className="mt-f5">{copy.summerSchool}</h2>
        <div className="paired-grid">
          {summerSchools.map(({ year, title, topic }) => (
            <article key={year}>
              <div className="flex items-center gap-f8 font-semibold text-(--teal)">
                <ShieldCheck aria-hidden="true" size={20} /> {year}
              </div>
              <h3 className="mt-f13 mb-f8 font-semibold">{title[language]}</h3>
              <p className="text-sm text-(--ink-soft)">{topic}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
