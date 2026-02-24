const ACCESS_TOKEN_KEY = 'mk_access_token'
const REFRESH_TOKEN_KEY = 'mk_refresh_token'

// Получение access token из localStorage.
// Проверка typeof window нужна для совместимости с SSR-средами.
export function getAccessToken() {
  if (typeof window === 'undefined') {
    return null
  }

  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

// Сохранение access token после входа/refresh.
export function setAccessToken(token: string) {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

// Удаление access token при логауте или протухшей сессии.
export function clearAccessToken() {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.removeItem(ACCESS_TOKEN_KEY)
}

// Получение refresh token из localStorage.
export function getRefreshToken() {
  if (typeof window === 'undefined') {
    return null
  }

  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

// Сохранение refresh token после входа/refresh.
export function setRefreshToken(token: string) {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem(REFRESH_TOKEN_KEY, token)
}

// Удаление refresh token.
export function clearRefreshToken() {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

// Полная очистка токенов.
export function clearAuthTokens() {
  clearAccessToken()
  clearRefreshToken()
}
