import { BriefcaseBusiness, GraduationCap, HeartPulse, Landmark } from 'lucide-react'
import type { Organisation } from '../../data/career'
import { publicAsset } from '../../lib/assets'

const logos: Record<string, string> = {
  Python: 'python', Java: 'java', 'Java EE': 'java', PHP: 'php', C: 'c',
  Django: 'django', Flask: 'flask', 'Spring Boot': 'spring', React: 'react',
  Angular: 'angular', 'Vue.js': 'vuejs', Flutter: 'flutter', Android: 'android',
  Streamlit: 'streamlit', WordPress: 'wordpress', PostgreSQL: 'postgresql',
  MySQL: 'mysql', SQLite: 'sqlite', Oracle: 'oracle', AWS: 'amazonwebservices',
  'Proxmox VE': 'proxmox', Linux: 'linux', Windows: 'windows11', 'Windows Server': 'windows11',
  Git: 'git', Trello: 'trello', Slack: 'slack', GitHub: 'github', LinkedIn: 'linkedin',
  XML: 'xml', 'Tailwind CSS': 'tailwindcss',
}

const simpleIcons: Record<string, string> = {
  Odoo: 'odoo', VMware: 'vmware', 'OWASP Top 10': 'owasp', 'OWASP API Security': 'owasp',
}

export function Brand({ name }: { name: string }) {
  const logo = logos[name]
  const simple = simpleIcons[name]
  if (!logo && !simple) return null
  const file = simple ? 'simple-icons/icons/' + simple : 'devicon/' + (logo === 'django' ? 'django-plain' : logo + '-original')
  return <img className="size-5 shrink-0 rounded bg-white object-contain p-0.5" alt=""
    src={publicAsset('assets/' + file + '.svg')} loading="lazy" width="20" height="20" />
}

export function Technologies({ items }: { items: string[] }) {
  if (!items.length) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map(item => (
        <li key={item} className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-(--line) bg-(--surface) px-2 py-1 text-[13px] font-medium text-(--ink-soft)">
          <Brand name={item} />{item}
        </li>
      ))}
    </ul>
  )
}

const images: Partial<Record<Organisation, string>> = {
  snt: 'img/SnT_Official_Blue_RGB.png',
  esp: 'institutions/esp.png',
  uadb: 'institutions/uadb.png',
  unchk: 'institutions/unchk.png',
}

export function OrganisationMark({ org }: { org: Organisation }) {
  const image = images[org]
  const Icon = org === 'firstAid' || org === 'msae' ? HeartPulse
    : org === 'mit' || org === 'ucao' ? GraduationCap : org === 'lita' ? Landmark : BriefcaseBusiness

  if (!image) return <Icon size={28} className="shrink-0 text-(--accent)" aria-hidden="true" />
  const wide = org === 'snt' || org === 'unchk'
  return <img alt="" loading="lazy" width={wide ? 148 : 48} height="48"
    className="h-12 max-w-full rounded-lg bg-white object-contain p-1" src={publicAsset('assets/' + image)} />
}
