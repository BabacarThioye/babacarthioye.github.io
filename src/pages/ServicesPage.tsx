import { ArrowRight, CodeXml, Microscope, Presentation } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services } from '../data/portfolio'
import { usePortfolio } from '../app/i18n'

const icons = { research: Microscope, software: CodeXml, teaching: Presentation }

export default function ServicesPage() {
  const { language, copy } = usePortfolio()
  return (
    <div className="service-grid">
      {services.map(service => {
        const Icon = icons[service.topic]
        return (
          <article className="service-card" key={service.topic}>
            <Icon size={20} aria-hidden="true" />
            <h2>{service.title[language]}</h2>
            <p>{service.description[language]}</p>
            <ul>{service.themes[language].map(item => <li key={item}>{item}</li>)}</ul>
            <Link to={'/contacts?topic=' + service.topic}>{copy.contactTopics[service.topic]} <ArrowRight size={16} aria-hidden="true" /></Link>
          </article>
        )
      })}
    </div>
  )
}
