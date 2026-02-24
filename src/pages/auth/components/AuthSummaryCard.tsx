import type { TFunction } from 'i18next'

export function AuthSummaryCard({ t }: { t: TFunction }) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-slate-900">{t('auth.summary.title')}</h2>
      <ul className="mt-4 space-y-2 text-sm text-slate-600">
        <li>• {t('auth.summary.item1')}</li>
        <li>• {t('auth.summary.item2')}</li>
        <li>• {t('auth.summary.item3')}</li>
        <li>• {t('auth.summary.item4')}</li>
        <li>• {t('auth.summary.item5')}</li>
      </ul>
    </aside>
  )
}
