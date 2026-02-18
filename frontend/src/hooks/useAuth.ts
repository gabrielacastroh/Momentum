import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export function useAuth(requireAuth = true) {
  const { user, loadProfile } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const token = localStorage.getItem('access')
    if (token && !user) {
      loadProfile()
    }
  }, [user, loadProfile])

  useEffect(() => {
    if (!requireAuth) return
    const token = localStorage.getItem('access')
    if (!token && location.pathname !== '/login' && location.pathname !== '/register') {
      navigate('/login', { replace: true })
    }
  }, [requireAuth, location.pathname, navigate])

  return { user, isAuthenticated: !!localStorage.getItem('access') }
}
