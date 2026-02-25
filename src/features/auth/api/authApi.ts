import { axiosInstance } from '@/shared/api/httpClient'
export interface LoginRequest {
  email?: string
  phone?: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken?: string
}

// Набор методов авторизации.
export const authApi = {
  // Выполняет вход и возвращает пару токенов.
  async login(payload: LoginRequest) {
    const { data } = await axiosInstance.post<LoginResponse>('/auth/login', payload)
    return data
  },

  // Выполняет выход; refresh token передаём, если он есть.
  async logout(refreshToken?: string | null) {
    await axiosInstance.post('/auth/logout', refreshToken ? { refreshToken } : undefined)
  },
}
