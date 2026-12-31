import { usePortfolio } from '../../app/i18n'
import { Technologies } from './Brand'

const groups = {
  backend: ['Python', 'Java', 'C', 'PHP', 'Flask', 'Django', 'Spring Boot', 'Java EE', 'WildFly'],
  web: ['React', 'Angular', 'Vue.js', 'Tailwind CSS', 'Android', 'Flutter', 'Streamlit', 'WordPress', 'Odoo'],
  databases: ['PostgreSQL', 'MySQL', 'SQLite', 'Oracle', 'Oracle APEX'],
  security: ['OWASP Top 10', 'OWASP API Security', 'Nmap', 'SAST', 'DAST', 'Pentesting'],
  systems: ['Linux', 'Windows Server', 'Active Directory', 'AWS', 'Sonatel Cloud', 'Proxmox VE', 'KVM', 'VMware'],
  teamwork: ['Git', 'CI/CD', 'Trello', 'Slack'],
}
const groupIds = Object.keys(groups) as (keyof typeof groups)[]

export function Skills() {
  const { copy } = usePortfolio()
  return (
    <section aria-labelledby="skills-title">
      <h2 id="skills-title">{copy.skillsTitle}</h2>
      <div className="paired-grid">
        {groupIds.map(id => (
          <article key={id}>
            <h3 className="mb-f13 font-semibold">{copy.skillGroups[id]}</h3>
            <Technologies items={groups[id]} />
          </article>
        ))}
      </div>
    </section>
  )
}
