import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { supervisedStudents } from '../data/portfolio'
import { usePortfolio } from '../app/i18n'

export default function StudentsPage() {
  const { copy } = usePortfolio()
  if (!supervisedStudents.length) {
    return (
      <div className="empty-state">
        <span aria-hidden="true"><GraduationCap size={20} /></span>
        <div>
          <h2 className="text-xl">{copy.studentEmpty}</h2>
          <p>{copy.studentEmptyText}</p>
          <Link className="text-link mt-f13" to="/contacts?topic=supervision">
            {copy.contactTopics.supervision} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    )
  }

  return <div className="students-grid">
    {supervisedStudents.map((student) => <article className="student-card" key={`${student.name}-${student.period}`}>
      <GraduationCap size={20} aria-hidden="true" />
      <div className="student-card-heading"><h2>{student.name}</h2><span>{student.status === 'current' ? copy.current : copy.completed}</span></div>
      <p>{student.level} · {student.period}</p>
      <strong>{student.topic}</strong>
    </article>)}
  </div>
}
