import { isAxiosError } from 'axios'

import { axiosInstance } from '@/shared/api/httpClient'

export interface Shield {
  id: string
  name: string
}

export interface SaveProjectPayload {
  activeShieldId: string
  equipmentClass: 'basic' | 'standard' | 'optimal'
  projectName: string
}

// Общий ключ кеша для списка щитов.
// Используем один и тот же ключ в useQuery и invalidateQueries.
export const SHIELDS_QUERY_KEY = ['configurator', 'shields'] as const

const FALLBACK_SHIELDS: Shield[] = [
  { id: 'shield-1', name: 'Вводной щит' },
  { id: 'shield-2', name: 'Щит квартиры' },
  { id: 'shield-3', name: 'Щит освещения' },
]

function isShield(value: unknown): value is Shield {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as { id?: unknown; name?: unknown }
  return typeof candidate.id === 'string' && typeof candidate.name === 'string'
}

function pickShieldsFromPayload(payload: unknown): Shield[] | null {
  if (Array.isArray(payload)) {
    return payload.filter(isShield)
  }

  if (!payload || typeof payload !== 'object') {
    return null
  }

  const wrappedPayload = payload as {
    data?: unknown
    items?: unknown
    shields?: unknown
  }

  const possibleArrayPayload = [
    wrappedPayload.shields,
    wrappedPayload.items,
    wrappedPayload.data,
  ]

  for (const candidate of possibleArrayPayload) {
    if (Array.isArray(candidate)) {
      return candidate.filter(isShield)
    }
  }

  return null
}

function isEndpointMissing(error: unknown) {
  // В foundation-режиме отсутствие endpoint ожидаемо,
  // поэтому именно 404 используем как условие fallback.
  return isAxiosError(error) && error.response?.status === 404
}

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/*
Карточка: getShields
Что делает: получает список щитов из API; если endpoint ещё не готов (404), возвращает fallback-данные.
Почему так: foundation должен работать даже при неполной серверной реализации.
Где используется: useQuery в ConfiguratorPage.
*/
// Получение списка щитов.
// Если endpoint отсутствует в foundation-режиме, используем fallback.
// Для остальных ошибок отдаём исключение в React Query.
export async function getShields() {
  try {
    const { data } = await axiosInstance.get<unknown>('/configurator/shields')
    const normalizedShields = pickShieldsFromPayload(data)

    if (normalizedShields) {
      return normalizedShields
    }

    // Если формат ответа неизвестен, в демо-режиме отдаём fallback.
    return FALLBACK_SHIELDS
  } catch (error) {
    if (isEndpointMissing(error)) {
      return FALLBACK_SHIELDS
    }

    // Любые "настоящие" сетевые ошибки отдаём наружу в useQuery.isError.
    throw error
  }
}

/*
Карточка: saveProjectStep
Что делает: сохраняет шаг проекта в API; при 404 использует fallback-успех для demo-потока.
Почему так: даёт стабильный UX на раннем этапе, но реальные ошибки (не 404) не скрывает.
Где используется: useMutation в ConfiguratorPage.
*/
// Сохранение параметров шага.
// При отсутствии endpoint в foundation-режиме используем fallback.
// Все остальные ошибки пробрасываем вверх, чтобы React Query
// показывал onError и позволял обработать сбой в UI.
export async function saveProjectStep(payload: SaveProjectPayload) {
  try {
    await axiosInstance.post('/configurator/project/step-1', payload)
    return { source: 'api' as const, success: true }
  } catch (error) {
    if (!isEndpointMissing(error)) {
      throw error
    }

    await delay(400)
    return { source: 'fallback' as const, success: true }
  }
}
