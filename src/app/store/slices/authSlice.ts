import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { AxiosError } from 'axios'

import { authApi, type LoginRequest, type LoginResponse } from '@/features/auth/api/authApi'
import {
  clearAuthTokens,
  clearRefreshToken,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/shared/api/authStorage'

// Режимы экрана авторизации.
export type AuthMode = 'login' | 'register'

// Текущий статус auth-процесса в UI.
type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'error'

interface AuthState {
  accessToken: string | null
  error: string | null
  mode: AuthMode
  status: AuthStatus
}

// Токен из localStorage.
const initialToken = getAccessToken()

// Начальное состояние slice.
const initialState: AuthState = {
  accessToken: initialToken,
  error: null,
  mode: 'login',
  status: initialToken ? 'authenticated' : 'idle',
}

// Достаёт сообщение об ошибке от backend (если есть), иначе использует fallback.
function getErrorMessage(error: unknown, fallback: string) {
  const axiosError = error as AxiosError<{ message?: string }>
  return axiosError.response?.data?.message ?? fallback
}

// Thunk логина: запрос токенов + запись их в storage.
export const loginThunk = createAsyncThunk<LoginResponse, LoginRequest, { rejectValue: string }>(
  'auth/login',
  async (payload: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authApi.login(payload)
      setAccessToken(response.accessToken)
      if (response.refreshToken) {
        setRefreshToken(response.refreshToken)
      } else {
        clearRefreshToken()
      }
      return response
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка авторизации'))
    }
  },
)

// Thunk логаута: запрос на сервер + дальнейшая очистка состояния в reducers.
export const logoutThunk = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authApi.logout(getRefreshToken())
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка выхода из системы'))
    }
  },
)

// Общая функция полного сброса auth-state и токенов.
function clearAuthState(state: AuthState) {
  state.accessToken = null
  state.error = null
  state.status = 'idle'
  clearAuthTokens()
}

// Главный auth slice: синхронные reducers + обработка жизненного цикла thunk'ов.
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Переключает вкладку/режим между login и register.
    setAuthMode: (state, action: PayloadAction<AuthMode>) => {
      state.mode = action.payload
    },
    // Принудительный выход (например, при невалидной сессии).
    forceLogout: (state) => {
      clearAuthState(state)
    },
  },
  extraReducers: (builder) => {
    builder
      // login pending: показываем загрузку и чистим старую ошибку.
      .addCase(loginThunk.pending, (state) => {
        state.error = null
        state.status = 'loading'
      })
      // login fulfilled: сохраняем токен в store и отмечаем успешную авторизацию.
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken
        state.error = null
        state.status = 'authenticated'
      })
      // login rejected: сбрасываем сессию и отображаем текст ошибки.
      .addCase(loginThunk.rejected, (state, action) => {
        clearAuthState(state)
        state.error = action.payload ?? action.error.message ?? 'Ошибка авторизации'
        state.status = 'error'
      })
      // logout pending: очищаем только текст ошибки.
      .addCase(logoutThunk.pending, (state) => {
        state.error = null
      })
      // logout fulfilled: успешный выход, полный сброс auth-state.
      .addCase(logoutThunk.fulfilled, (state) => {
        clearAuthState(state)
      })
      // logout rejected: даже при ошибке API локально считаем пользователя разлогиненным.
      .addCase(logoutThunk.rejected, (state) => {
        clearAuthState(state)
      })
  },
})

export const { setAuthMode, forceLogout } = authSlice.actions

export default authSlice.reducer
