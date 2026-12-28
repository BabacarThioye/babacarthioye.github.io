import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { usePortfolio } from '../app/i18n'
import { summerSchools } from '../data/teachingCourses'
import { Timeline } from '../features/content/Timeline'

export default function TeachingPage() {
  const { language, copy } = usePortfolio()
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
        <Link className="text-link mt-f13" to="/contacts?topic=teaching">
          {copy.contactTopics.teaching} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </section>
    </>
  )
}
