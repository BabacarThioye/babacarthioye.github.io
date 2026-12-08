import { ArrowUpRight, Check, Layers3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { teachingCourses } from '../../data/teachingCourses'
import type { ContentCopy } from './pageCopy'

export function TeachingCourseCatalog({ copy }: { copy: ContentCopy }) {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage === 'fr' ? 'fr' : 'en'

  return (
    <>
      <section className="teaching-approach" aria-labelledby="teaching-approach-title">
        <div className="teaching-approach-icon" aria-hidden="true">
          <Layers3 size={22} />
        </div>
        <div className="teaching-approach-copy">
          <p className="content-label">{copy.teachingKicker}</p>
          <h2 id="teaching-approach-title">{copy.teachingApproachTitle}</h2>
          <p>{copy.teachingApproach}</p>
        </div>
        <div className="teaching-course-count" aria-label={`${teachingCourses.length} ${copy.teachingCourseCount}`}>
          <strong>{String(teachingCourses.length).padStart(2, '0')}</strong>
          <span>{copy.teachingCourseCount}</span>
        </div>
      </section>

      <section className="teaching-catalog" aria-labelledby="teaching-catalog-title">
        <div className="teaching-catalog-heading">
          <h2 id="teaching-catalog-title">{copy.teachingCourseLabel}</h2>
          <span>{teachingCourses.length.toString().padStart(2, '0')}</span>
        </div>

        <div className="teaching-course-grid">
          {teachingCourses.map((course, index) => (
            <article className="teaching-course-card" key={course.id}>
              <div className="teaching-course-topline">
                <span className="teaching-course-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={`teaching-course-area area-${course.area.toLowerCase()}`}>
                  {copy.teachingAreas[course.area]}
                </span>
              </div>

              <h3>{course.title[language]}</h3>
              <p className="teaching-course-summary">{course.summary[language]}</p>

              <div className="teaching-course-level">
                <span>{copy.teachingLevelLabel}</span>
                <strong>{copy.teachingLevels[course.level]}</strong>
              </div>

              <div className="teaching-course-modules">
                <h4>{copy.teachingTopicsLabel}</h4>
                <ul>
                  {course.modules[language].map((module) => (
                    <li key={module}>
                      <Check size={14} aria-hidden="true" />
                      <span>{module}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="teaching-course-practical">
                <span>{copy.teachingPracticalLabel}</span>
                <p>{course.practical[language]}</p>
                <ArrowUpRight size={16} aria-hidden="true" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
