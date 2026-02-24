import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { AxiosError } from 'axios'

import { authApi, type AuthUser, type LoginRequest } from '@/features/auth/api/authApi'
import {
  clearAuthTokens,
  clearRefreshToken,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/shared/api/authStorage'

export type AuthMode = 'login' | 'register'
type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'error'

interface AuthState {
  accessToken: string | null
  error: string | null
  mode: AuthMode
  status: AuthStatus
  user: AuthUser | null
}

/*
Карточка: initialState (auth)
Что делает: восстанавливает accessToken из localStorage и задаёт стартовый статус auth.
Почему так: после перезагрузки страницы пользователь не должен мгновенно разлогиниваться.
Где используется: createSlice({ initialState }).
*/
// При старте приложения пробуем восстановить сессию из localStorage.
const initialToken = getAccessToken()

const initialState: AuthState = {
  accessToken: initialToken,
  error: null,
  mode: 'login',
  status: initialToken ? 'authenticated' : 'idle',
  user: null,
}

/*
Карточка: loginThunk
Что делает: выполняет login-запрос, сохраняет токены и возвращает данные авторизации.
Почему так: асинхронную сетевую логику держим в thunk, а не внутри компонентов.
Где используется: AuthPage -> dispatch(loginThunk(...)).
*/
// AsyncThunk для входа:
// делает запрос в API и сохраняет access/refresh токены в storage.
export const loginThunk = createAsyncThunk(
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
      const axiosError = error as AxiosError<{ message?: string }>
      return rejectWithValue(axiosError.response?.data?.message ?? 'Ошибка авторизации')
    }
  },
)

/*
Карточка: logoutThunk
Что делает: отправляет logout на сервер и завершает текущую сессию.
Почему так: сервер должен знать о завершении refresh-сессии, даже если клиент потом очищает токены локально.
Где используется: AppRouter/AuthPage -> dispatch(logoutThunk()).
*/
// AsyncThunk для выхода:
// сообщает серверу о завершении сессии и затем очищает локальное состояние.
export const logoutThunk = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await authApi.logout(getRefreshToken())
    return true
  } catch (error) {
    const axiosError = error as AxiosError<{ message?: string }>
    return rejectWithValue(axiosError.response?.data?.message ?? 'Ошибка выхода из системы')
  }
})

/*
Карточка: clearAuthState
Что делает: очищает auth-ветку RTK state и localStorage-токены.
Почему так: единая функция исключает рассинхронизацию состояния между разными ветками logout-flow.
Где используется: forceLogout reducer + logoutThunk fulfilled/rejected.
*/
// Единая функция очистки auth-состояния и токенов.
function clearAuthState(state: AuthState) {
  state.accessToken = null
  state.error = null
  state.status = 'idle'
  state.user = null
  clearAuthTokens()
}

/*
Карточка: authSlice
Что делает: описывает синхронные reducers и async lifecycle для login/logout.
Почему так: createSlice концентрирует бизнес-логику состояния в одном месте.
Где используется: подключён в store как reducer auth.
*/
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Переключение режима формы: вход/регистрация.
    setAuthMode: (state, action: PayloadAction<AuthMode>) => {
      state.mode = action.payload
    },
    // Принудительный логаут (например, после 401 и неудачного refresh).
    forceLogout: (state) => {
      clearAuthState(state)
    },
  },
  extraReducers: (builder) => {
    // Lifecycle обработчики thunk'ов:
    // pending/fulfilled/rejected синхронизируют UI-статусы и ошибки авторизации.
    builder
      .addCase(loginThunk.pending, (state) => {
        state.error = null
        state.status = 'loading'
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken
        state.error = null
        state.status = 'authenticated'
        state.user = null
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.accessToken = null
        state.error = String(action.payload ?? action.error.message ?? 'Ошибка авторизации')
        state.status = 'error'
        state.user = null
        clearAuthTokens()
      })
      .addCase(logoutThunk.pending, (state) => {
        state.error = null
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        clearAuthState(state)
      })
      .addCase(logoutThunk.rejected, (state) => {
        clearAuthState(state)
      })
  },
})

export const { setAuthMode, forceLogout } = authSlice.actions

export default authSlice.reducer
