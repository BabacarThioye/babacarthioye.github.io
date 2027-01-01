import { profile } from '../data/portfolio'
import { ChevronDown, ChevronRight, Mail, Menu, Moon, Settings2, Sun } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { changeLanguage, languages, prepareLanguage, usePortfolio } from '../app/i18n'
import { updatePageMeta } from '../lib/pageMeta'
import { preload } from '../lib/preload'
import { preference } from '../app/preferences'
import { PageBoundary } from './PageBoundary'
import { PageSkeleton } from './PageSkeleton'
import type { Theme } from '../app/types'
import { portfolioSections } from '../data/sections'
import { Sidebar } from './Sidebar'
import { InterfaceEffects } from './InterfaceEffects'

function initialTheme(): Theme {
  const stored = preference('theme')
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function PortfolioLayout() {
  const { t, language, copy, pageTitle: titleFor } = usePortfolio()
  const [switching, setSwitching] = useState<'idle' | 'pending' | 'error'>('idle')
  const [theme, setTheme] = useState(initialTheme)
  const [menu, setMenu] = useState<'navigation' | 'preferences' | null>(null)
  const isMobileMenuOpen = menu === 'navigation'
  const isPreferencesOpen = menu === 'preferences'
  const [isHeaderCompact, setIsHeaderCompact] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const preferencesRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  const section = portfolioSections.find(item => item.path === path)
  const isBooking = path === '/booking'
  const progressId = section?.id ?? (isBooking ? 'booking' : undefined)
  const pageId = progressId ?? (path === '/' ? 'overview' : 'notFound')
  const pageTitle = titleFor(pageId)
  const [heading, pageDescription] = section
    ? copy[section.id]
    : [null, t(isBooking ? 'bookingDescription' : 'siteDescription')]
  const nextLanguage = language === 'fr' ? 'en' : 'fr'
  const ThemeIcon = theme === 'light' ? Moon : Sun

  function togglePreferences() {
    if (!isPreferencesOpen) preload(() => prepareLanguage(nextLanguage))
    setMenu(isPreferencesOpen ? null : 'preferences')
  }

  async function switchLanguage() {
    if (switching === 'pending') return
    setSwitching('pending')
    try {
      await changeLanguage(nextLanguage)
      setSwitching('idle')
    } catch {
      setSwitching('error')
    }
  }

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    updatePageMeta(heading || pageTitle, pageDescription, path, Boolean(section) || path === '/')
  }, [heading, pageDescription, pageTitle, path, section])

  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    preference('theme', theme)
    document.documentElement.style.colorScheme = theme
    document
      .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#111b25' : '#ffffff')
  }, [theme])

  useEffect(() => {
    if (!menu) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (menu === 'preferences') preferencesRef.current?.querySelector('button')?.focus()
      setMenu(null)
    }
    const closeOutside = (event: PointerEvent) => {
      if (!preferencesRef.current?.contains(event.target as Node)) setMenu(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    if (menu === 'preferences') window.addEventListener('pointerdown', closeOutside)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('pointerdown', closeOutside)
    }
  }, [menu])

  useEffect(() => {
    if (!isMobileMenuOpen) return
    const button = menuButton.current
    const desktop = window.matchMedia('(min-width: 64rem)')
    const closeOnDesktop = () => { if (desktop.matches) setMenu(null) }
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
    function onScroll() {
      const y = window.scrollY
      setIsHeaderCompact(y > 24)
      if (y === 0 || y > 480) setShowBackToTop(y > 480)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="portfolio-shell" data-theme={theme}>
      <div inert={isMobileMenuOpen}>
        <InterfaceEffects showBackToTop={showBackToTop} />
      </div>
      <a inert={isMobileMenuOpen} className="skip-link" href="#main-content">{t('skip')}</a>
      <Sidebar isOpen={isMobileMenuOpen} onNavigate={() => setMenu(null)} />
      {isMobileMenuOpen && (
        <button className="sidebar-backdrop" tabIndex={-1} type="button"
          aria-label={t('closeMenuLabel')} onClick={() => setMenu(null)} />
      )}

      <div className="workspace" inert={isMobileMenuOpen}>
        <header className={`workspace-header${isHeaderCompact ? ' workspace-header-compact' : ''}`}>
          <div className="workspace-heading">
            <button ref={menuButton} className="mobile-menu-button" type="button"
              aria-label={t('menuLabel')} aria-expanded={isMobileMenuOpen}
              aria-controls="main-navigation" onClick={() => setMenu('navigation')}>
              <Menu size={20} aria-hidden="true" />
            </button>
            <div className="workspace-trail">
              <NavLink className="workspace-breadcrumb" to="/">{t('brand')}</NavLink>
              <ChevronRight size={15} aria-hidden="true" />
              <span className="workspace-title" aria-current="page">{pageTitle}</span>
            </div>
          </div>

          <div className="workspace-tools">
            {pageId !== 'contacts' && <NavLink className="header-contact" to="/contacts">
              <Mail size={16} aria-hidden="true" />{copy.contactAction}
            </NavLink>}
            <div className="workspace-actions" ref={preferencesRef}
              onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(null) }}>
              <button className="toolbar-button preferences-trigger" type="button" aria-label={t('preferences')} aria-expanded={isPreferencesOpen} aria-controls="display-preferences"
                onClick={togglePreferences}>
                <Settings2 size={20} aria-hidden="true" /><ChevronDown className={isPreferencesOpen ? 'preferences-chevron-open' : ''} size={14} aria-hidden="true" />
              </button>
              {isPreferencesOpen && <div id="display-preferences" className="preferences-menu">
                <button type="button" aria-busy={switching === 'pending'} aria-disabled={switching === 'pending'}
                  onClick={switchLanguage}>
                  <span aria-live="polite" lang={switching === 'pending' ? language : nextLanguage}>
                    {switching === 'pending' ? t('languagePending') : languages[nextLanguage]}
                  </span>
                  <b aria-hidden="true">{nextLanguage.toUpperCase()}</b>
                </button>
                {switching === 'error' && <p className="px-f13 text-sm text-(--danger)" role="alert">{t('languageError')}</p>}
                <button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                  <span>{t(theme === 'light' ? 'themeLabel' : 'lightThemeLabel')}</span>
                  <ThemeIcon size={16} aria-hidden="true" />
                </button>
              </div>}
            </div>
          </div>
        </header>

        <main id="main-content" className="page-content" tabIndex={-1}>
          <PageBoundary key={pathname}>
            <Suspense fallback={progressId ? <PageSkeleton label={t(`progress.${progressId}`)} /> : null}>
              {section ? (
                <article className="section-page">
                  <header className="section-page-heading">
                    <h1>{heading}</h1>
                    <p>{pageDescription}</p>
                  </header>
                  <Outlet />
                </article>
              ) : <Outlet />}
            </Suspense>
          </PageBoundary>
        </main>

        <footer className="workspace-footer">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          {isBooking && <a href="#main-content">{t('backToTop')}</a>}
          <NavLink to="/contacts">{copy.contacts[0]}</NavLink>
        </footer>
      </div>
    </div>
  )
}
