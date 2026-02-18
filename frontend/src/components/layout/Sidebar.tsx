import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { Button } from '@/components/ui/Button'

const nav = [
  { to: '/', label: 'Dashboard', icon: '◉' },
  { to: '/goals', label: 'Goals', icon: '◎' },
  { to: '/stats', label: 'Statistics', icon: '▣' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
]

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const { sidebarOpen, setSidebarOpen, darkMode, toggleDarkMode } = useUIStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      <button
        type="button"
        className="fixed left-5 top-5 z-50 flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-surface-800 shadow-soft border border-surface-200/60 dark:border-surface-700 md:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        <span className="text-surface-600 dark:text-surface-400">
          {sidebarOpen ? '✕' : '☰'}
        </span>
      </button>
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : -280 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-surface-200/80 bg-white dark:border-surface-700 dark:bg-surface-800 md:translate-x-0"
      >
        <div className="flex h-18 items-center border-b border-surface-100 px-6 dark:border-surface-700">
          <span className="text-title font-semibold tracking-tight text-surface-900 dark:text-surface-100">
            Momentum
          </span>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-4">
          {nav.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-body font-medium transition-colors duration-200 ${
                  isActive
                    ? 'bg-surface-100 text-surface-900 dark:bg-surface-700 dark:text-surface-100'
                    : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900 dark:text-surface-400 dark:hover:bg-surface-700/50 dark:hover:text-surface-100'
                }`
              }
            >
              <span className="text-lg opacity-80">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-surface-100 p-4 dark:border-surface-700">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="truncate text-caption text-surface-500 dark:text-surface-400">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-surface-500 transition-colors hover:bg-surface-100 hover:text-surface-700 dark:hover:bg-surface-700 dark:hover:text-surface-300"
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀' : '☽'}
            </button>
          </div>
          <Button variant="ghost" size="sm" fullWidth onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </motion.aside>
    </>
  )
}
