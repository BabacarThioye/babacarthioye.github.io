import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { services } from '../data/portfolio'
import { usePortfolioPreferences } from '../app/preferences'
import { SectionLayout } from '../features/content/SectionLayout'

export function ServicesPage() {
  const { language } = usePortfolioPreferences()
  return <SectionLayout section="services">{(copy) => <div className="service-grid">
    {services.map((service) => <article className="service-card" key={service.title.en}>
      <ArrowUpRight size={18} aria-hidden="true" /><h3>{service.title[language]}</h3><p>{service.description[language]}</p>
      <ul>{service.themes[language].map((item) => <li key={item}>{item}</li>)}</ul>
      <Link to="/contacts">{copy.collaboration} <ArrowUpRight size={13} /></Link>
    </article>)}
  </div>}</SectionLayout>
}
