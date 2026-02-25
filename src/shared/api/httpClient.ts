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

// Колбэк приложения на случай принудительного завершения сессии.
let unauthorizedHandler: UnauthorizedHandler = null
// Общий промис обновления токена, чтобы не делать параллельные refresh-запросы.
let refreshPromise: Promise<string> | null = null

// Служебные метаданные клиента для backend-логирования и трассировки.
const APP_PLATFORM = import.meta.env.VITE_APP_PLATFORM ?? 'web'
const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? '1.0.0'

// Для этих роутов не запускаем refresh после 401, чтобы не попасть в циклы авторизации.
const AUTH_REFRESH_SKIP_ROUTES = [
  '/auth/login',
  '/auth/logout',
  '/auth/refresh',
  '/auth/registration/start',
  '/auth/registration/complete',
  '/auth/password/reset/start',
  '/auth/password/reset/complete',
]

// Базовые настройки для всех HTTP-клиентов приложения.
const baseConfig = {
  // Базовый URL API (из env, с fallback на прокси /api).
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  // Таймаут одного запроса.
  timeout: 15_000,
  // Отправляем cookie/сессионные данные, если backend их использует.
  withCredentials: true,
  // Служебные заголовки о платформе и версии клиента.
  headers: {
    'X-App-Platform': APP_PLATFORM,
    'X-App-Version': APP_VERSION,
  },
}

// Регистрирует обработчик, который вызывается после неуспешной авторизации.
export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler
}

// Основной клиент для запросов приложения.
export const axiosInstance = axios.create(baseConfig)
// Отдельный клиент для refresh, чтобы избежать рекурсии интерсепторов.
const refreshClient = axios.create(baseConfig)

// Проверяет, нужно ли пропустить механизм refresh для конкретного URL.
function shouldSkipRefresh(url?: string) {
  return AUTH_REFRESH_SKIP_ROUTES.some((route) => url?.includes(route))
}

// Завершает сессию: очищает токены и уведомляет приложение.
function endSession() {
  clearAuthTokens()
  unauthorizedHandler?.()
}

// Обновляет access token через refresh token и сохраняет новые токены.
async function requestTokenRefresh() {
  const refreshToken = getRefreshToken()
  const { data } = await refreshClient.post<{ accessToken: string; refreshToken?: string }>(
    '/auth/refresh',
    refreshToken ? { refreshToken } : undefined,
  )

  setAccessToken(data.accessToken)

  if (data.refreshToken) {
    setRefreshToken(data.refreshToken)
  } else {
    clearRefreshToken()
  }

  return data.accessToken
}

// Гарантирует single-flight: один refresh-запрос на все параллельные 401.
function ensureTokenRefresh() {
  if (!refreshPromise) {
    refreshPromise = requestTokenRefresh().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

// Перед каждым запросом подставляет актуальный access token в Authorization.
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// На 401 пытается один раз обновить токен и повторить запрос, иначе завершает сессию.
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const requestConfig = error.config as RetriableRequestConfig | undefined

    if (status !== 401 || !requestConfig) {
      return Promise.reject(error)
    }

    if (requestConfig._retry || shouldSkipRefresh(requestConfig.url)) {
      endSession()
      return Promise.reject(error)
    }

    requestConfig._retry = true

    try {
      const accessToken = await ensureTokenRefresh()
      requestConfig.headers = requestConfig.headers ?? {}
      requestConfig.headers.Authorization = `Bearer ${accessToken}`
      return axiosInstance(requestConfig)
    } catch {
      endSession()
      return Promise.reject(error)
    }
  },
)
