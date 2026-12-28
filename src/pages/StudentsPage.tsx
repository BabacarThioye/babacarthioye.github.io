import { FileQuestion, GraduationCap } from 'lucide-react'
import { supervisedStudents } from '../data/portfolio'
import { usePortfolio } from '../app/i18n'

export default function StudentsPage() {
  const { copy } = usePortfolio()
  if (!supervisedStudents.length) {
    return (
      <div className="empty-state">
        <span aria-hidden="true"><FileQuestion size={20} /></span>
        <div><strong>{copy.studentEmpty}</strong><p>{copy.studentEmptyText}</p></div>
      </div>
    )
  }

  return <div className="students-grid">
    {supervisedStudents.map((student) => <article className="student-card" key={`${student.name}-${student.period}`}>
      <GraduationCap size={20} aria-hidden="true" />
      <div className="student-card-heading"><h3>{student.name}</h3><span>{student.status === 'current' ? copy.current : copy.completed}</span></div>
      <p>{student.level} · {student.period}</p>
      <strong>{student.topic}</strong>
    </article>)}
  </div>
}
