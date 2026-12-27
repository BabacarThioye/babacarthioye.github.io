import { ChevronDown, Menu, Moon, Settings2, Sun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Language, PortfolioPreferences, Theme } from '../app/types'
import { portfolioSections } from '../data/sections'
import { Sidebar } from './Sidebar'
import { InterfaceEffects } from './InterfaceEffects'

function getStoredPreference<T extends string>(
  key: string,
  validValues: readonly T[],
  fallback: T,
): T {
  const storedValue = localStorage.getItem(key)
  return validValues.find((value) => value === storedValue) ?? fallback
}

export function PortfolioLayout() {
  const { t, i18n } = useTranslation()
  const [language, setLanguage] = useState<Language>(() =>
    getStoredPreference('portfolio-language', ['fr', 'en'], 'en'),
  )
  const [theme, setTheme] = useState<Theme>(() =>
    getStoredPreference(
      'portfolio-theme',
      ['light', 'dark'],
      window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    ),
  )
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false)
  const [isHeaderCompact, setIsHeaderCompact] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const preferencesRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const section = portfolioSections.find((item) => item.path === pathname)
  const pageTitle =
    pathname === '/' || pathname === '/overview'
      ? t('overview')
      : pathname === '/booking'
        ? language === 'fr' ? 'Rendez-vous' : 'Booking'
      : section
        ? t(section.id)
        : t('notFound')
  const pageDescription = pathname === '/booking'
    ? language === 'fr' ? 'Demander un rendez-vous.' : 'Request a meeting.'
    : section ? t(`content.${section.id}.1`) : t('siteDescription')

  const preferences: PortfolioPreferences = {
    language,
    setLanguage,
    theme,
    setTheme,
  }

  useEffect(() => {
    localStorage.setItem('portfolio-language', language)
    void i18n.changeLanguage(language)
    document.documentElement.lang = language
    document.title = `${pageTitle} — Babacar Thioye`
    document
      .querySelector<HTMLMetaElement>('meta[name="description"]')
      ?.setAttribute('content', pageDescription)
  }, [i18n, language, pageDescription, pageTitle])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    localStorage.setItem('portfolio-theme', theme)
    document.documentElement.style.colorScheme = theme
    document
      .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#111b25' : '#ffffff')
  }, [theme])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false)
        if (isPreferencesOpen) preferencesRef.current?.querySelector('button')?.focus()
        setIsPreferencesOpen(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isPreferencesOpen])

  useEffect(() => {
    if (!isMobileMenuOpen) return
    const button = menuButton.current
    const desktop = window.matchMedia('(min-width: 64rem)')
    const closeOnDesktop = () => { if (desktop.matches) setIsMobileMenuOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('.sidebar-close')?.focus({ preventScroll: true })
    })
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(frame)
      desktop.removeEventListener('change', closeOnDesktop)
      document.body.style.overflow = previousOverflow
      if (!desktop.matches) button?.focus({ preventScroll: true })
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    const onScroll = () => setIsHeaderCompact(window.scrollY > 24)
    const onPointerDown = (event: PointerEvent) => {
      if (!preferencesRef.current?.contains(event.target as Node)) setIsPreferencesOpen(false)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <div className="portfolio-shell" data-theme={theme}>
      <div inert={isMobileMenuOpen}>
        <InterfaceEffects routeKey={pathname} />
      </div>
      <a inert={isMobileMenuOpen} className="skip-link" href="#main-content">{language === 'fr' ? 'Aller au contenu' : 'Skip to content'}</a>
      <Sidebar
        isOpen={isMobileMenuOpen}
        onNavigate={() => setIsMobileMenuOpen(false)}
      />
      {isMobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          tabIndex={-1}
          type="button"
          aria-label={t('closeMenuLabel')}
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="workspace" inert={isMobileMenuOpen}>
        <header className={`workspace-header${isHeaderCompact ? ' workspace-header-compact' : ''}`}>
          <div className="workspace-heading">
            <button
              ref={menuButton}
              className="mobile-menu-button"
              type="button"
              aria-label={
                isMobileMenuOpen ? t('closeMenuLabel') : t('menuLabel')
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls="main-navigation"
              onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <div>
              <p className="workspace-breadcrumb">{t('brand')}</p>
              <h1 className="workspace-title">{pageTitle}</h1>
            </div>
          </div>

          <div className="workspace-actions" ref={preferencesRef}>
            <button className="toolbar-button preferences-trigger" type="button" aria-label={language === 'fr' ? 'Préférences d’affichage' : 'Display preferences'} aria-expanded={isPreferencesOpen} aria-controls="display-preferences" onClick={() => setIsPreferencesOpen((open) => !open)}>
              <Settings2 size={20} aria-hidden="true" /><ChevronDown className={isPreferencesOpen ? 'preferences-chevron-open' : ''} size={14} aria-hidden="true" />
            </button>
            {isPreferencesOpen && <div id="display-preferences" className="preferences-menu">
              <button type="button" onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}><span>{language === 'fr' ? 'English' : 'Français'}</span><b>{language === 'fr' ? 'EN' : 'FR'}</b></button>
              <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light')}><span>{theme === 'light' ? t('themeLabel') : t('lightThemeLabel')}</span>{theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}</button>
            </div>}
          </div>
        </header>

        <main id="main-content" className="page-content" tabIndex={-1}>
          <Outlet context={preferences} />
        </main>

        <footer className="workspace-footer">
          <span>© {new Date().getFullYear()} Babacar Thioye</span>
          {pathname === '/booking' && <a href="#main-content">{language === 'fr' ? 'Haut de page' : 'Back to top'}</a>}
          <NavLink to="/contacts">{t('contacts')}</NavLink>
        </footer>
      </div>
    </div>
  )
}
