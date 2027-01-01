import { BriefcaseBusiness, GraduationCap, HeartPulse, Landmark } from 'lucide-react'
import type { Organisation } from '../../data/career'
import snt from '../../assets/snt-blue.webp'
import esp from '../../assets/institutions/esp.png'
import uadb from '../../assets/institutions/uadb.webp'
import unchk from '../../assets/institutions/unchk.png'

const icons = import.meta.glob<string>('../../assets/icons/*.{svg,webp}', {
  eager: true, import: 'default', query: '?url&no-inline',
})

const logos: Record<string, string> = {
  Python: 'python', Java: 'java', 'Java EE': 'java', PHP: 'php', C: 'c',
  Django: 'django', Flask: 'flask', 'Spring Boot': 'spring', React: 'react',
  Angular: 'angular', 'Vue.js': 'vuejs', Flutter: 'flutter', Android: 'android',
  Streamlit: 'streamlit', WordPress: 'wordpress', PostgreSQL: 'postgresql',
  MySQL: 'mysql', SQLite: 'sqlite', Oracle: 'oracle', AWS: 'amazonwebservices',
  'Proxmox VE': 'proxmox', Linux: 'linux', Windows: 'windows11', 'Windows Server': 'windows11',
  Git: 'git', Trello: 'trello', Slack: 'slack', GitHub: 'github', LinkedIn: 'linkedin',
  XML: 'xml', 'Tailwind CSS': 'tailwindcss',
  Odoo: 'odoo', VMware: 'vmware', 'OWASP Top 10': 'owasp', 'OWASP API Security': 'owasp',
}

export function Brand({ name, deferred = false }: { name: string; deferred?: boolean }) {
  const logo = logos[name]
  if (!logo) return null
  if (deferred) return <span className="size-5 shrink-0" aria-hidden="true" />
  const src = icons['../../assets/icons/' + logo + (logo === 'linux' ? '.webp' : '.svg')]
  return <img className="size-5 shrink-0 rounded bg-white object-contain p-f2" alt=""
    src={src} loading="lazy" width="20" height="20" />
}

export function Technologies({ items, deferIcons }: { items: string[]; deferIcons?: boolean }) {
  if (!items.length) return null
  return (
    <ul className="flex flex-wrap gap-f8">
      {items.map(item => (
        <li key={item} className="inline-flex max-w-full items-center gap-f8 rounded-lg border border-(--line) bg-(--surface) px-f8 py-f5 text-sm font-medium text-(--ink-soft)">
          <Brand name={item} deferred={deferIcons} />{item}
        </li>
      ))}
    </ul>
  )
}

const images: Partial<Record<Organisation, string>> = {
  snt, esp, uadb, unchk,
}

export function OrganisationMark({ org }: { org: Organisation }) {
  const image = images[org]
  const Icon = org === 'firstAid' || org === 'msae' ? HeartPulse
    : org === 'mit' || org === 'ucao' ? GraduationCap : org === 'lita' ? Landmark : BriefcaseBusiness

  if (!image) return <Icon size={28} className="shrink-0 text-(--accent)" aria-hidden="true" />
  const wide = org === 'snt' || org === 'unchk'
  return <img alt="" loading="lazy" width={wide ? 148 : 48} height="48"
    className="h-12 max-w-full rounded-lg bg-white object-contain p-f5" src={image} />
}
