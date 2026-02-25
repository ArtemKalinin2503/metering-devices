// Ключи токенов в localStorage.
const ACCESS_TOKEN_KEY = 'mk_access_token'
const REFRESH_TOKEN_KEY = 'mk_refresh_token'

// Проверка браузерного окружения (защита от SSR/тестов без window).
function canUseStorage() {
  return typeof window !== 'undefined'
}

// Безопасно читает значение из localStorage.
function getStoredValue(key: string) {
  if (!canUseStorage()) {
    return null
  }

  return localStorage.getItem(key)
}

// Безопасно записывает значение в localStorage.
function setStoredValue(key: string, value: string) {
  if (!canUseStorage()) {
    return
  }

  localStorage.setItem(key, value)
}

// Безопасно удаляет значение из localStorage.
function removeStoredValue(key: string) {
  if (!canUseStorage()) {
    return
  }

  localStorage.removeItem(key)
}

// Возвращает текущий access token.
export function getAccessToken() {
  return getStoredValue(ACCESS_TOKEN_KEY)
}

// Сохраняет access token.
export function setAccessToken(token: string) {
  setStoredValue(ACCESS_TOKEN_KEY, token)
}

// Удаляет access token.
export function clearAccessToken() {
  removeStoredValue(ACCESS_TOKEN_KEY)
}

// Возвращает текущий refresh token.
export function getRefreshToken() {
  return getStoredValue(REFRESH_TOKEN_KEY)
}

// Сохраняет refresh token.
export function setRefreshToken(token: string) {
  setStoredValue(REFRESH_TOKEN_KEY, token)
}

// Удаляет refresh token.
export function clearRefreshToken() {
  removeStoredValue(REFRESH_TOKEN_KEY)
}

// Полностью очищает auth-сессию в storage.
export function clearAuthTokens() {
  clearAccessToken()
  clearRefreshToken()
}
