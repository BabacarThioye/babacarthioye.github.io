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
        <h2 id="summer-schools" className="mt-2 mb-5 text-2xl font-semibold">{copy.summerSchool}</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {summerSchools.map(({ year, title, topic }) => (
            <article key={year} className="rounded-2xl border border-(--line) bg-(--surface-muted) p-5">
              <div className="flex items-center gap-2 font-semibold text-(--teal)">
                <ShieldCheck aria-hidden="true" size={20} /> {year}
              </div>
              <h3 className="mt-4 mb-2 text-lg font-semibold">{title[language]}</h3>
              <p className="text-sm text-(--ink-soft)">{topic}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
