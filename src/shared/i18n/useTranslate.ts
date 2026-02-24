import { useTranslation } from 'react-i18next'

import type { AppLanguage } from '@/shared/i18n/translations'

// Локальный хелпер-хук вокруг react-i18next:
// отдаёт t, текущий язык и функцию переключения языка.
export function useTranslate() {
  const { i18n, t } = useTranslation()

  const language = (i18n.resolvedLanguage ?? i18n.language ?? 'ru') as AppLanguage

  return {
    language,
    setLanguage: (nextLanguage: AppLanguage) => i18n.changeLanguage(nextLanguage),
    t,
  }
}
