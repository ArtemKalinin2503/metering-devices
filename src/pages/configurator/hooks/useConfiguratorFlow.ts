import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { type FormEvent, useState } from 'react'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { type EquipmentClass, setActiveShield, setEquipmentClass } from '@/app/store/slices/configuratorSlice'
import { SHIELDS_QUERY_KEY, type Shield, getShields, saveProjectStep } from '@/features/configurator/api/configuratorApi'

// Контракт, который хук отдаёт UI-слою конфигуратора.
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

export function useConfiguratorFlow(t: TFunction): UseConfiguratorFlowResult {
  const dispatch = useAppDispatch()

  // Доступ Query-кэшу.
  const queryClient = useQueryClient()

  // Текущие выборы пользователя из глобального состояния.
  const activeShieldId = useAppSelector((state) => state.configurator.activeShieldId)
  const equipmentClass = useAppSelector((state) => state.configurator.equipmentClass)

  // Локальные поля экрана: имя проекта и статус последнего сохранения.
  const [projectName, setProjectName] = useState(() => t('configurator.defaultProjectName'))
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null)

  // Подписи вариантов класса оборудования.
  const equipmentLabels: Record<EquipmentClass, string> = {
    basic: t('configurator.equipment.basic'),
    standard: t('configurator.equipment.standard'),
    optimal: t('configurator.equipment.optimal'),
  }

  // Загрузка списка щитов из API с кэшированием в React Query.
  const shieldsQuery = useQuery({ queryFn: getShields, queryKey: SHIELDS_QUERY_KEY })

  // Сохранение шага проекта и обработка UI-состояний успеха/ошибки.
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

  // Список щитов и текущий выбранный щит.
  const shields = shieldsQuery.data ?? []
  const activeShield = shields.find((shield) => shield.id === activeShieldId)

  // Отправляет на API текущие параметры конфигурации проекта.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    saveMutation.mutate({
      activeShieldId,
      equipmentClass,
      projectName,
    })
  }

  // Выбор активного щита в Redux.
  function selectShield(shieldId: string) {
    dispatch(setActiveShield(shieldId))
  }

  // Выбор класса оборудования в Redux.
  function selectEquipmentClass(equipment: EquipmentClass) {
    dispatch(setEquipmentClass(equipment))
  }

  return {
    activeShieldId,
    activeShieldName: activeShield?.name ?? '',
    equipmentClass,
    equipmentLabels,
    isSaveError: saveMutation.isError,
    isSavePending: saveMutation.isPending,
    isShieldsError: shieldsQuery.isError,
    isShieldsLoading: shieldsQuery.isPending,
    onProjectNameChange: setProjectName,
    onSubmit,
    projectName,
    saveFeedback,
    selectEquipmentClass,
    selectShield,
    shields,
  }
}
