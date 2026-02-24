import type { TFunction } from 'i18next'
import type { FormEvent } from 'react'

import type { EquipmentClass } from '@/app/store/slices/configuratorSlice'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'

interface ConfiguratorProjectFormProps {
  activeShieldName: string
  equipmentClass: EquipmentClass
  equipmentLabels: Record<EquipmentClass, string>
  isSaveError: boolean
  isSavePending: boolean
  onProjectNameChange: (value: string) => void
  onSelectEquipmentClass: (equipment: EquipmentClass) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  projectName: string
  saveFeedback: string | null
  t: TFunction
}

export function ConfiguratorProjectForm({
  activeShieldName,
  equipmentClass,
  equipmentLabels,
  isSaveError,
  isSavePending,
  onProjectNameChange,
  onSelectEquipmentClass,
  onSubmit,
  projectName,
  saveFeedback,
  t,
}: ConfiguratorProjectFormProps) {
  return (
    <form className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" onSubmit={onSubmit}>
      <h1 className="text-2xl font-semibold text-slate-900">{t('configurator.stepTitle')}</h1>
      <p className="mt-1 text-sm text-slate-500">{t('configurator.stepDescription')}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Input
          label={t('configurator.fields.projectName')}
          onChange={(event) => onProjectNameChange(event.target.value)}
          value={projectName}
        />
        <Input label={t('configurator.fields.activeShield')} readOnly value={activeShieldName} />
      </div>

      <div className="mt-5 space-y-2">
        <p className="text-sm font-semibold text-slate-700">{t('configurator.equipmentTitle')}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(equipmentLabels) as EquipmentClass[]).map((equipmentType) => (
            <button
              className={
                equipmentType === equipmentClass
                  ? 'rounded-xl border border-brand-300 bg-brand-50 px-3 py-3 text-left text-sm font-semibold text-brand-900'
                  : 'rounded-xl border border-slate-200 bg-white px-3 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50'
              }
              key={equipmentType}
              onClick={() => onSelectEquipmentClass(equipmentType)}
              type="button"
            >
              {equipmentLabels[equipmentType]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button loading={isSavePending} type="submit">
          {t('configurator.actions.save')}
        </Button>
        <Button type="button" variant="outline">
          {t('configurator.actions.cancel')}
        </Button>
        {saveFeedback ? (
          <span className={isSaveError ? 'text-sm font-medium text-red-600' : 'text-sm font-medium text-emerald-700'}>
            {saveFeedback}
          </span>
        ) : null}
      </div>
    </form>
  )
}
