import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { type FormEvent, useState } from 'react'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { type EquipmentClass, setActiveShield, setEquipmentClass } from '@/app/store/slices/configuratorSlice'
import { SHIELDS_QUERY_KEY, type Shield, getShields, saveProjectStep } from '@/features/configurator/api/configuratorApi'

export interface UseConfiguratorFlowResult {
  activeShieldId: string
  activeShieldName: string
  equipmentClass: EquipmentClass
  equipmentLabels: Record<EquipmentClass, string>
  isSaveError: boolean
  isSavePending: boolean
  isShieldsError: boolean
  isShieldsLoading: boolean
  onProjectNameChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  projectName: string
  saveFeedback: string | null
  selectEquipmentClass: (equipment: EquipmentClass) => void
  selectShield: (shieldId: string) => void
  shields: Shield[]
}

/*
Карточка: useConfiguratorFlow
Что делает: инкапсулирует server/client state шага "О проекте" (useQuery/useMutation + RTK + локальные UI-данные).
Почему так: page-компонент остаётся тонким оркестратором, а бизнес-логика сосредоточена в hook.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/pages/ConfiguratorPage.tsx
*/
export function useConfiguratorFlow(t: TFunction): UseConfiguratorFlowResult {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()

  const activeShieldId = useAppSelector((state) => state.configurator.activeShieldId)
  const equipmentClass = useAppSelector((state) => state.configurator.equipmentClass)

  const [projectName, setProjectName] = useState(() => t('configurator.defaultProjectName'))
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null)

  const equipmentLabels: Record<EquipmentClass, string> = {
    basic: t('configurator.equipment.basic'),
    standard: t('configurator.equipment.standard'),
    optimal: t('configurator.equipment.optimal'),
  }

  const shieldsQuery = useQuery({ queryFn: getShields, queryKey: SHIELDS_QUERY_KEY })

  const saveMutation = useMutation({
    mutationFn: saveProjectStep,
    onMutate: () => {
      setSaveFeedback(null)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SHIELDS_QUERY_KEY })
      setSaveFeedback(t('configurator.saveSuccess'))
    },
    onError: () => {
      setSaveFeedback(t('configurator.saveError'))
    },
  })

  // Дополнительная защита на случай некорректного payload от API.
  const shields = Array.isArray(shieldsQuery.data) ? shieldsQuery.data : []
  const activeShield = shields.find((shield) => shield.id === activeShieldId)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    saveMutation.mutate({
      activeShieldId,
      equipmentClass,
      projectName,
    })
  }

  function selectShield(shieldId: string) {
    dispatch(setActiveShield(shieldId))
  }

  function selectEquipmentClass(equipment: EquipmentClass) {
    dispatch(setEquipmentClass(equipment))
  }

  function onProjectNameChange(value: string) {
    setProjectName(value)
  }

  return {
    activeShieldId,
    activeShieldName: activeShield?.name ?? '',
    equipmentClass,
    equipmentLabels,
    isSaveError: saveMutation.isError,
    isSavePending: saveMutation.isPending,
    isShieldsError: shieldsQuery.isError,
    isShieldsLoading: shieldsQuery.isLoading,
    onProjectNameChange,
    onSubmit,
    projectName,
    saveFeedback,
    selectEquipmentClass,
    selectShield,
    shields,
  }
}
