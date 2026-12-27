import { ArrowUpRight, CodeXml, Microscope, Presentation } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services } from '../data/portfolio'
import { usePortfolioPreferences } from '../app/preferences'
import { SectionLayout } from '../features/content/SectionLayout'

const icons = [Microscope, CodeXml, Presentation]

export function ServicesPage() {
  const { language } = usePortfolioPreferences()
  return (
    <SectionLayout section="services">
      {copy => (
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
      )}
    </SectionLayout>
  )
}
