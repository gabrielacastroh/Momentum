import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { authService } from '@/services/auth'

interface AuthState {
  user: User | null
  setUser: (user: User | null) => void
  loadProfile: () => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      loadProfile: async () => {
        try {
          const user = await authService.profile()
          set({ user })
        } catch {
          set({ user: null })
        }
      },
      logout: () => {
        authService.logout()
        set({ user: null })
      },
    }),
    { name: 'momentum-auth', partialize: (s) => ({ user: s.user }) }
  )
)
