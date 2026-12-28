import { ArrowUpRight, CodeXml, Microscope, Presentation } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services } from '../data/portfolio'
import { usePortfolio } from '../app/i18n'

const icons = [Microscope, CodeXml, Presentation]

export default function ServicesPage() {
  const { language, copy } = usePortfolio()
  return (
    <div className="service-grid">
      {services.map((service, index) => {
        const Icon = icons[index] ?? ArrowUpRight
        return (
          <article className="service-card" key={service.title.en}>
            <Icon size={20} aria-hidden="true" />
            <h3>{service.title[language]}</h3>
            <p>{service.description[language]}</p>
            <ul>{service.themes[language].map(item => <li key={item}>{item}</li>)}</ul>
            <Link to="/contacts">{copy.collaboration} <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </article>
        )
      })}
    </div>
  )
}
