import { isAxiosError } from 'axios'

import { axiosInstance } from '@/shared/api/httpClient'

// Модель щита, которую использует UI конфигуратора.
export interface Shield {
  id: string
  name: string
}

// Payload для сохранения шага "О проекте".
export interface SaveProjectPayload {
  activeShieldId: string
  equipmentClass: 'basic' | 'standard' | 'optimal'
  projectName: string
}

// Ключ кэша React Query для списка щитов.
export const SHIELDS_QUERY_KEY = ['configurator', 'shields'] as const

// Резервный список щитов, если endpoint пока не реализован на backend.
const FALLBACK_SHIELDS: Shield[] = [
  { id: 'shield-1', name: 'Вводной щит' },
  { id: 'shield-2', name: 'Щит квартиры' },
  { id: 'shield-3', name: 'Щит освещения' },
]

// Поддерживаем разные варианты формы ответа API.
type ShieldsResponse = Shield[] | { data: Shield[] } | { items: Shield[] } | { shields: Shield[] }

// Определяет ситуацию "endpoint отсутствует" (HTTP 404).
function isEndpointMissing(error: unknown) {
  return isAxiosError(error) && error.response?.status === 404
}

// Нормализует payload к единому виду Shield[].
function unwrapShields(payload: ShieldsResponse): Shield[] {
  if (Array.isArray(payload)) {
    return payload
  }

  if ('shields' in payload) {
    return payload.shields
  }

  if ('items' in payload) {
    return payload.items
  }

  return payload.data
}

// Запрашивает список щитов; при 404 отдаёт fallback для локальной разработки.
export async function getShields(): Promise<Shield[]> {
  try {
    const { data } = await axiosInstance.get<ShieldsResponse>('/configurator/shields')
    return unwrapShields(data)
  } catch (error) {
    if (isEndpointMissing(error)) {
      return FALLBACK_SHIELDS
    }

    throw error
  }
}

// Сохраняет первый шаг проекта; при 404 имитирует успешный результат через fallback.
export async function saveProjectStep(payload: SaveProjectPayload) {
  try {
    await axiosInstance.post('/configurator/project/step-1', payload)
    return { source: 'api' as const, success: true }
  } catch (error) {
    if (!isEndpointMissing(error)) {
      throw error
    }

    return { source: 'fallback' as const, success: true }
  }
}
