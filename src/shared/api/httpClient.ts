import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

import {
  clearAuthTokens,
  clearRefreshToken,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/shared/api/authStorage'

type UnauthorizedHandler = (() => void) | null
type RetriableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

// Колбэк, который приложение передаёт извне:
// вызываем его, когда сессия окончательно невалидна (нужно разлогинить UI).
let unauthorizedHandler: UnauthorizedHandler = null
// Общий promise refresh-запроса.
// Нужен для дедупликации: если много запросов одновременно получили 401,
// они будут ждать один и тот же refresh, а не запускать десятки refresh подряд.
let refreshPromise: Promise<string | null> | null = null

const APP_PLATFORM = import.meta.env.VITE_APP_PLATFORM ?? 'web'
const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? '1.0.0'
const AUTH_REFRESH_SKIP_ROUTES = [
  // Для этих эндпоинтов refresh не нужен:
  // иначе легко получить бесконечный цикл авторизационных запросов.
  '/auth/login',
  '/auth/logout',
  '/auth/refresh',
  '/auth/registration/start',
  '/auth/registration/complete',
  '/auth/password/reset/start',
  '/auth/password/reset/complete',
]

const baseConfig = {
  // Базовый URL API (обычно из .env, локально по умолчанию /api).
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15_000,
  // Позволяет отправлять cookie, если бэкенд их использует.
  withCredentials: true,
  headers: {
    // Технические заголовки клиента.
    'X-App-Platform': APP_PLATFORM,
    'X-App-Version': APP_VERSION,
  },
}

/*
Карточка: setUnauthorizedHandler
Что делает: регистрирует внешний колбэк, который вызывается при окончательно невалидной сессии.
Почему так: axios-слой не должен напрямую зависеть от Redux, поэтому logout инициируется через callback.
Где используется: /Users/artem.kalinin2503/Desktop/metering-devices/src/app/providers/AppProviders.tsx
*/
// Регистрация обработчика "сессия истекла".
export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler
}

// Основной клиент для всех API-запросов приложения.
export const axiosInstance = axios.create(baseConfig)
// Отдельный клиент для refresh, чтобы исключить рекурсивный вызов интерцептора.
const refreshClient = axios.create(baseConfig)

/*
Карточка: shouldSkipRefresh
Что делает: определяет, нужно ли пропустить refresh-механику для конкретного URL.
Почему так: для auth-endpoint'ов refresh может зациклить сценарий (login -> 401 -> refresh -> 401 -> ...).
Где используется: внутри response interceptor этого файла.
*/
// Для auth-эндпоинтов не пытаемся делать refresh по 401,
// чтобы не попасть в циклические сценарии.
function shouldSkipRefresh(url?: string) {
  return AUTH_REFRESH_SKIP_ROUTES.some((route) => url?.includes(route))
}

/*
Карточка: requestTokenRefresh
Что делает: отправляет запрос /auth/refresh, сохраняет новые токены и возвращает access token.
Почему так: refresh вынесен в отдельную функцию, чтобы переиспользовать её в dedupe-обёртке.
Где используется: ensureTokenRefresh().
*/
// Запрос на обновление токена.
// Возвращает новый access token и при необходимости обновляет refresh token.
async function requestTokenRefresh() {
  const refreshToken = getRefreshToken()
  const body = refreshToken ? { refreshToken } : {}

  // Важно: refresh выполняем через отдельный client без response-перехвата 401.
  // Иначе refresh-запрос мог бы сам попасть в refresh-логику рекурсивно.
  const { data } = await refreshClient.post<{ accessToken: string; refreshToken?: string }>('/auth/refresh', body)

  setAccessToken(data.accessToken)

  if (data.refreshToken) {
    setRefreshToken(data.refreshToken)
  } else {
    clearRefreshToken()
  }

  return data.accessToken
}

/*
Карточка: ensureTokenRefresh
Что делает: гарантирует, что параллельные 401 будут ждать один общий refreshPromise.
Почему так: предотвращает "шторм" refresh-запросов и гонки записи токенов.
Где используется: response interceptor при обработке 401.
*/
// Гарантирует, что в один момент времени выполняется только один refresh.
function ensureTokenRefresh() {
  if (!refreshPromise) {
    refreshPromise = requestTokenRefresh().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

/*
Карточка: request interceptor
Что делает: перед каждым запросом подставляет Authorization Bearer token.
Почему так: убираем дублирование headers во всех API-модулях.
Где используется: автоматически для каждого axiosInstance-запроса.
*/
// Request interceptor:
// автоматически добавляет Authorization: Bearer <token> к каждому запросу.
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

/*
Карточка: response interceptor (401 flow)
Что делает: обрабатывает 401, пробует refresh, повторяет исходный запрос или завершает сессию.
Почему так: централизованная auth-логика делает поведение одинаковым для всех endpoint'ов.
Где используется: автоматически для каждого axiosInstance-ответа.
*/
// Response interceptor:
// 1) если ошибка не 401 -> просто отдаём ошибку дальше;
// 2) если 401 -> пробуем refresh и повторяем исходный запрос один раз;
// 3) если refresh не помог -> очищаем токены и инициируем forceLogout через handler.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const requestConfig = error.config as RetriableRequestConfig | undefined

    // Любая не-401 ошибка не относится к сценариям обновления токена.
    if (status !== 401 || !requestConfig) {
      return Promise.reject(error)
    }

    // Если повтор уже был (_retry=true) или endpoint в skip-списке —
    // считаем сессию невалидной и завершаем её.
    if (requestConfig._retry || shouldSkipRefresh(requestConfig.url)) {
      clearAuthTokens()
      unauthorizedHandler?.()
      return Promise.reject(error)
    }

    // Маркер "повтор уже выполнен" защищает от зацикливания
    // при повторном 401 после refresh.
    requestConfig._retry = true

    try {
      const accessToken = await ensureTokenRefresh()

      if (!accessToken) {
        throw error
      }

      requestConfig.headers = requestConfig.headers ?? {}
      requestConfig.headers.Authorization = `Bearer ${accessToken}`

      // Повторяем исходный запрос уже с обновлённым access token.
      return axiosInstance(requestConfig)
    } catch {
      // Любая ошибка refresh трактуется как окончание сессии.
      clearAuthTokens()
      unauthorizedHandler?.()
      return Promise.reject(error)
    }
  },
)
