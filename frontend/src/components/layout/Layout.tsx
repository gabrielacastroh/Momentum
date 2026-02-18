import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useUIStore } from '@/store/uiStore'

export function Layout() {
  const { sidebarOpen } = useUIStore()

  return (
    <div className="flex min-h-screen bg-surface-50 dark:bg-surface-900">
      <Sidebar />
      <main
        className={`flex-1 transition-[margin] duration-300 ease-out ${
          sidebarOpen ? 'md:ml-64' : 'md:ml-0'
        }`}
      >
        <div className="mx-auto max-w-5xl px-6 py-8 md:px-10 md:py-10">
          <Suspense fallback={<div className="animate-pulse rounded-lg bg-surface-200 dark:bg-surface-700 h-32" />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
