import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { type AppLanguage, translations } from '@/shared/i18n/translations'

const LANGUAGE_STORAGE_KEY = 'mk_language'
const FALLBACK_LANGUAGE: AppLanguage = 'ru'
const AVAILABLE_LANGUAGES: AppLanguage[] = ['ru', 'en']

// Определяем язык при старте:
// 1) читаем сохранённый язык из localStorage,
// 2) если его нет/он невалиден — используем fallback.
function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') {
    return FALLBACK_LANGUAGE
  }

  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)

  if (savedLanguage && AVAILABLE_LANGUAGES.includes(savedLanguage as AppLanguage)) {
    return savedLanguage as AppLanguage
  }

  return FALLBACK_LANGUAGE
}

// Инициализация i18next и подключение react-i18next.
void i18n.use(initReactI18next).init({
  fallbackLng: FALLBACK_LANGUAGE,
  interpolation: {
    escapeValue: false,
  },
  lng: getInitialLanguage(),
  resources: {
    en: { translation: translations.en },
    ru: { translation: translations.ru },
  },
  returnNull: false,
})

if (typeof window !== 'undefined') {
  // Сохраняем выбранный язык между сессиями.
  i18n.on('languageChanged', (lng) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng)
  })
}

export default i18n
