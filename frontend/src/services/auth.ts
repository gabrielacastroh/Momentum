import { api } from './api'
import type { User, AuthTokens } from '@/types'

export const authService = {
  async login(email: string, password: string): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>('/auth/login/', { email, password })
    if (data.access) localStorage.setItem('access', data.access)
    if (data.refresh) localStorage.setItem('refresh', data.refresh)
    return data
  },

  async register(email: string, username: string, password: string): Promise<{ user: User }> {
    const { data } = await api.post<{ user: User }>('/auth/register/', {
      email,
      username,
      password,
      password_confirm: password,
    })
    return data
  },

  async profile(): Promise<User> {
    const { data } = await api.get<User>('/auth/profile/')
    return data
  },

  async updateProfile(payload: Partial<Pick<User, 'username'>>): Promise<User> {
    const { data } = await api.patch<User>('/auth/profile/', payload)
    return data
  },

  logout(): void {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
  },
}
