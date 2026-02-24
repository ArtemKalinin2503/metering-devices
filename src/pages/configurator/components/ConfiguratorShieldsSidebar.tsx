import type { TFunction } from 'i18next'

import type { Shield } from '@/features/configurator/api/configuratorApi'
import { Button } from '@/shared/ui/Button'

interface ConfiguratorShieldsSidebarProps {
  activeShieldId: string
  isError: boolean
  isLoading: boolean
  onSelectShield: (shieldId: string) => void
  shields: Shield[]
  t: TFunction
}

export function ConfiguratorShieldsSidebar({
  activeShieldId,
  isError,
  isLoading,
  onSelectShield,
  shields,
  t,
}: ConfiguratorShieldsSidebarProps) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">{t('configurator.shieldsTitle')}</h2>
        <Button size="sm" variant="ghost">
          {t('configurator.addShield')}
        </Button>
      </div>

      {isLoading ? <p className="text-sm text-slate-500">{t('configurator.loadingShields')}</p> : null}
      {isError ? <p className="text-sm font-medium text-red-600">{t('configurator.loadingShieldsError')}</p> : null}

      <div className="space-y-2">
        {shields.map((shield) => (
          <button
            className={
              shield.id === activeShieldId
                ? 'w-full rounded-xl border border-brand-300 bg-brand-50 px-3 py-2 text-left text-sm font-semibold text-brand-900'
                : 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50'
            }
            key={shield.id}
            onClick={() => onSelectShield(shield.id)}
            type="button"
          >
            {shield.name}
          </button>
        ))}
      </div>
    </aside>
  )
}
