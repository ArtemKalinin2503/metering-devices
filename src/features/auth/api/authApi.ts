import { axiosInstance } from '@/shared/api/httpClient'

export interface LoginRequest {
  email?: string
  phone?: string
  password: string
}

export interface AuthUser {
  id: string
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken?: string
}

// API-методы авторизации.
// Здесь только сетевые вызовы; бизнес-логика (dispatch/storage/errors)
// остаётся в RTK thunks.
export const authApi = {
  async login(payload: LoginRequest) {
    const { data } = await axiosInstance.post<LoginResponse>('/auth/login', payload)
    return data
  },

  async logout(refreshToken?: string | null) {
    await axiosInstance.post('/auth/logout', refreshToken ? { refreshToken } : {})
  },
}
