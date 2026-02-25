import { useTranslation } from 'react-i18next'

import type { AppLanguage } from '@/shared/i18n/translations'

export function useTranslate() {
  const { i18n, t } = useTranslation()

  const language = (i18n.resolvedLanguage ?? i18n.language ?? 'ru') as AppLanguage

  return {
    language,
    setLanguage: (nextLanguage: AppLanguage) => i18n.changeLanguage(nextLanguage),
    t,
  }
}
