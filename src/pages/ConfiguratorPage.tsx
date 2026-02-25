import { ConfiguratorProjectForm } from '@/pages/configurator/components/ConfiguratorProjectForm'
import { ConfiguratorShieldsSidebar } from '@/pages/configurator/components/ConfiguratorShieldsSidebar'
import { useConfiguratorFlow } from '@/pages/configurator/hooks/useConfiguratorFlow'
import { useTranslate } from '@/shared/i18n/useTranslate'

export function ConfiguratorPage() {
  const { t } = useTranslate()
  const flow = useConfiguratorFlow(t)

  return (
    <section className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <ConfiguratorShieldsSidebar
        activeShieldId={flow.activeShieldId}
        isError={flow.isShieldsError}
        isLoading={flow.isShieldsLoading}
        onSelectShield={flow.selectShield}
        shields={flow.shields}
        t={t}
      />

      <ConfiguratorProjectForm
        activeShieldName={flow.activeShieldName}
        equipmentClass={flow.equipmentClass}
        equipmentLabels={flow.equipmentLabels}
        isSaveError={flow.isSaveError}
        isSavePending={flow.isSavePending}
        onProjectNameChange={flow.onProjectNameChange}
        onSelectEquipmentClass={flow.selectEquipmentClass}
        onSubmit={flow.onSubmit}
        projectName={flow.projectName}
        saveFeedback={flow.saveFeedback}
        t={t}
      />
    </section>
  )
}
