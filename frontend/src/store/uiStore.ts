import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  darkMode: boolean
  sidebarOpen: boolean
  toggleDarkMode: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      darkMode: false,
      sidebarOpen: true,
      toggleDarkMode: () => {
        set((s) => {
          const next = !s.darkMode
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next)
          }
          return { darkMode: next }
        })
      },
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'momentum-ui',
      partialize: (s) => ({ darkMode: s.darkMode }),
      onRehydrateStorage: () => (state) => {
        if (state?.darkMode && typeof document !== 'undefined') {
          document.documentElement.classList.add('dark')
        }
      },
    }
  )
)
