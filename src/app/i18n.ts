import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import type { Language } from './types'
import { preference } from './preferences'
import { en, type headings } from './locales/en'

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
    strictKeyChecks: true
  }
}

export const languages = { en: 'English', fr: 'Français' } satisfies Record<Language, string>
type PageId = keyof typeof headings | 'overview' | 'booking' | 'notFound'

const ready = i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  supportedLngs: Object.keys(languages),
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnEmptyString: false,
  returnNull: false,
})

let french: Promise<void> | undefined

export function prepareLanguage(language: Language) {
  if (language === 'en') return ready
  return french ??= import('./locales/fr').then(({ fr }) => {
    i18n.addResourceBundle('fr', 'translation', fr)
  }).catch(error => {
    french = undefined
    throw error
  })
}

export async function changeLanguage(language: Language) {
  await prepareLanguage(language)
  await i18n.changeLanguage(language)
  preference('language', language)
}

// A transient failure must not overwrite the visitor's saved language.
export async function restoreLanguage() {
  await ready
  if (preference('language') === 'fr') await changeLanguage('fr').catch(() => undefined)
}

export function usePortfolio() {
  const { t, i18n } = useTranslation()
  const language: Language = i18n.resolvedLanguage === 'fr' ? 'fr' : 'en'
  const messages: typeof en = i18n.getResourceBundle(language, 'translation') ?? en
  function pageTitle(id: PageId) {
    if (id === 'overview' || id === 'booking' || id === 'notFound') return messages[id]
    const shortcuts: Partial<Record<keyof typeof headings, string>> = messages.shortTitles
    return shortcuts[id] ?? messages.content[id][0]
  }
  return { t, language, copy: messages.content, pageTitle }
}
