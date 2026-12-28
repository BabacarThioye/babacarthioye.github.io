import { ChevronDown, Menu, Moon, Settings2, Sun } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { usePortfolio } from '../app/i18n'
import { PageSkeleton } from './PageSkeleton'
import type { Theme } from '../app/types'
import { portfolioSections } from '../data/sections'
import { Sidebar } from './Sidebar'
import { InterfaceEffects } from './InterfaceEffects'

function initialTheme(): Theme {
  const stored = localStorage.getItem('portfolio-theme')
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function PortfolioLayout() {
  const { t, i18n, language, copy, pageTitle: titleFor } = usePortfolio()
  const [theme, setTheme] = useState(initialTheme)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false)
  const [isHeaderCompact, setIsHeaderCompact] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const preferencesRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  const section = portfolioSections.find(item => item.path === path)
  const isBooking = path === '/booking'
  const pageId = section?.id ?? (isBooking ? 'booking' : path === '/' ? 'overview' : 'notFound')
  const pageTitle = titleFor(pageId)
  const [heading, pageDescription] = section
    ? copy[section.id]
    : [null, t(isBooking ? 'bookingDescription' : 'siteDescription')]
  const nextLanguage = language === 'fr' ? 'en' : 'fr'
  const ThemeIcon = theme === 'light' ? Moon : Sun

  useEffect(() => {
    localStorage.setItem('portfolio-language', language)
    document.documentElement.lang = language
    document.title = `${pageTitle} — Babacar Thioye`
    document
      .querySelector<HTMLMetaElement>('meta[name="description"]')
      ?.setAttribute('content', pageDescription)
  }, [language, pageDescription, pageTitle])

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
              <button type="button" onClick={() => i18n.changeLanguage(nextLanguage)}>
                <span>{nextLanguage === 'en' ? 'English' : 'Français'}</span>
                <b>{nextLanguage.toUpperCase()}</b>
              </button>
              <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                <span>{t(theme === 'light' ? 'themeLabel' : 'lightThemeLabel')}</span>
                <ThemeIcon size={16} aria-hidden="true" />
              </button>
            </div>}
          </div>
        </header>

        <main id="main-content" className="page-content" tabIndex={-1}>
          <Suspense key={pathname} fallback={section || isBooking ? <PageSkeleton label={t('progress.' + pageId)} /> : null}>
            {section ? (
              <article className="section-page">
                <header className="section-page-heading">
                  <h2>{heading}</h2>
                  <p>{pageDescription}</p>
                </header>
                <Outlet />
              </article>
            ) : <Outlet />}
          </Suspense>
        </main>

        <footer className="workspace-footer">
          <span>© {new Date().getFullYear()} Babacar Thioye</span>
          {isBooking && <a href="#main-content">{t('backToTop')}</a>}
          <NavLink to="/contacts">{copy.contacts[0]}</NavLink>
        </footer>
      </div>
    </div>
  )
}
