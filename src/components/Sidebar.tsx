import { profile } from '../data/portfolio'
import { Fragment } from 'react'
import { LayoutDashboard, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { usePortfolio } from '../app/i18n'
import { portfolioSections } from '../data/sections'

const navigation = [
  { id: 'overview', group: 'brand', path: '/', icon: LayoutDashboard, preload: undefined },
  ...portfolioSections,
] as const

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
          {profile.initials}
        </span>
        <div>
          <strong>{profile.name}</strong>
          <span>{t('sidebarDescription')}</span>
        </div>
        <button className="sidebar-close" type="button" aria-label={t('closeMenuLabel')} onClick={onNavigate}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="sidebar-navigation">
        {navigation.map(({ id, path, group, icon: Icon, preload }, index) => (
          <Fragment key={id}>
            {navigation[index - 1]?.group !== group && <span className="sidebar-caption">{t(group)}</span>}
            <NavLink to={path} onClick={onNavigate} onMouseEnter={preload} onFocus={preload}
              className={({ isActive }) => isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}>
              <Icon size={19} aria-hidden="true" />
              <span>{pageTitle(id)}</span>
            </NavLink>
          </Fragment>
        ))}
      </nav>

    </aside>
  )
}
