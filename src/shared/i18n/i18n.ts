import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { type AppLanguage, translations } from '@/shared/i18n/translations'

const LANGUAGE_STORAGE_KEY = 'mk_language'
const FALLBACK_LANGUAGE: AppLanguage = 'ru'
const AVAILABLE_LANGUAGES = new Set<AppLanguage>(['ru', 'en'])

function toLanguage(value: string | null): AppLanguage | null {
  if (!value) {
    return null
  }

  return AVAILABLE_LANGUAGES.has(value as AppLanguage) ? (value as AppLanguage) : null
}

const storedLanguage = typeof window === 'undefined' ? null : localStorage.getItem(LANGUAGE_STORAGE_KEY)

void i18n.use(initReactI18next).init({
  fallbackLng: FALLBACK_LANGUAGE,
  interpolation: {
    escapeValue: false,
  },
  lng: toLanguage(storedLanguage) ?? FALLBACK_LANGUAGE,
  resources: {
    en: { translation: translations.en },
    ru: { translation: translations.ru },
  },
  returnNull: false,
})

if (typeof window !== 'undefined') {
  i18n.on('languageChanged', (lng) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng)
  })
}

export default i18n
