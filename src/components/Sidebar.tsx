import { LayoutDashboard, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { usePortfolio } from '../app/i18n'
import { portfolioSections } from '../data/sections'

const navigation = [
  { id: 'overview', path: '/', icon: LayoutDashboard, preload: undefined },
  ...portfolioSections,
]

interface SidebarProps {
  isOpen: boolean
  onNavigate: () => void
}

export function Sidebar({ isOpen, onNavigate }: SidebarProps) {
  const { t, pageTitle } = usePortfolio()

  return (
    <aside id="main-navigation" className={`sidebar${isOpen ? ' sidebar-open' : ''}`} aria-label={t('navigationLabel')}>
      <div className="sidebar-profile">
        <span className="profile-monogram" aria-hidden="true">
          BT
        </span>
        <div>
          <strong>Babacar Thioye</strong>
          <span>{t('sidebarDescription')}</span>
        </div>
        <button className="sidebar-close" type="button" aria-label={t('closeMenuLabel')} onClick={onNavigate}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="sidebar-navigation">
        <span className="sidebar-caption">{t('brand')}</span>
        {navigation.map(({ id, path, icon: Icon, preload }) => (
          <NavLink
            key={id}
            to={path}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' sidebar-link-active' : ''}`
            }
            onClick={onNavigate}
            onMouseEnter={preload}
            onFocus={preload}
          >
            <span className="sidebar-icon" aria-hidden="true"><Icon size={20} /></span>
            <span>{pageTitle(id)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-note">© {new Date().getFullYear()}</span>
      </div>
    </aside>
  )
}
