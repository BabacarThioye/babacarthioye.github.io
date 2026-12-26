import { useTranslation } from 'react-i18next'
import { usePortfolioPreferences } from '../../app/preferences'
import { Technologies } from './Brand'

const groups = [
  { en: 'Languages and backend', fr: 'Langages et back-end', items: ['Python', 'Java', 'C', 'PHP', 'Flask', 'Django', 'Spring Boot', 'Java EE', 'WildFly'] },
  { en: 'Web and mobile', fr: 'Web et mobile', items: ['React', 'Angular', 'Vue.js', 'Tailwind CSS', 'Android', 'Flutter', 'Streamlit', 'WordPress', 'Odoo'] },
  { en: 'Databases', fr: 'Bases de données', items: ['PostgreSQL', 'MySQL', 'SQLite', 'Oracle', 'Oracle APEX'] },
  { en: 'Application security', fr: 'Sécurité applicative', items: ['OWASP Top 10', 'OWASP API Security', 'Nmap', 'SAST', 'DAST', 'Pentesting'] },
  { en: 'Systems and cloud', fr: 'Systèmes et cloud', items: ['Linux', 'Windows Server', 'Active Directory', 'AWS', 'Sonatel Cloud', 'Proxmox VE', 'KVM', 'VMware'] },
  { en: 'Delivery and teamwork', fr: 'Livraison et collaboration', items: ['Git', 'CI/CD', 'Trello', 'Slack'] },
]

export function Skills() {
  const { language } = usePortfolioPreferences()
  const { t } = useTranslation()
  return (
    <section className="mt-12" aria-labelledby="skills-title">
      <h2 id="skills-title" className="mb-6 text-2xl font-semibold tracking-tight">{t('content.skillsTitle')}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map(group => (
          <article key={group.en} className="min-w-0 rounded-2xl border border-(--line) bg-(--surface-muted) p-5">
            <h3 className="mb-3 text-base font-semibold">{group[language]}</h3>
            <Technologies items={group.items} />
          </article>
        ))}
      </div>
    </section>
  )
}
