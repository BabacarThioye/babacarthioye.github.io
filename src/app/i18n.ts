import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import type { Language } from './types'
import { translations } from './translations'
import { pageCopy } from '../features/content/pageCopy'
import { contactCopy } from '../features/content/contactCopy'

const storedLanguage = typeof window === 'undefined' ? 'en' : localStorage.getItem('portfolio-language')

void i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: { ...translations.fr, content: pageCopy.fr, contact: contactCopy.fr } },
    en: { translation: { ...translations.en, content: pageCopy.en, contact: contactCopy.en } },
  },
  lng: storedLanguage === 'fr' ? 'fr' : 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
})

export function usePortfolio() {
  const { t, i18n } = useTranslation()
  const language: Language = i18n.resolvedLanguage === 'fr' ? 'fr' : 'en'
  const copy = pageCopy[language]
  const pageTitle = (id: string) => t([id, `content.${id}.0`])
  return { t, i18n, language, copy, pageTitle }
}
