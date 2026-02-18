import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { useToast } from '@/hooks/useToast'
import { authService } from '@/services/auth'

const schema = z.object({
  username: z.string().min(2, 'At least 2 characters'),
})

type FormData = z.infer<typeof schema>

export function SettingsPage() {
  const { user, setUser } = useAuthStore()
  const { darkMode, toggleDarkMode } = useUIStore()
  const { success, error: showError } = useToast()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: user?.username ?? '' },
  })

  useEffect(() => {
    if (user?.username) reset({ username: user.username })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.username])

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const updated = await authService.updateProfile({ username: data.username })
      setUser(updated)
      success('Profile updated')
    } catch {
      showError('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-2xl space-y-section"
    >
      <header className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-description">
          Manage your account and preferences.
        </p>
      </header>

      <Card padding="lg">
        <h2 className="section-title">Profile</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <Input
            label="Email"
            value={user?.email ?? ''}
            disabled
            className="opacity-70"
          />
          <Input
            label="Username"
            error={errors.username?.message}
            {...register('username')}
          />
          <Button type="submit" loading={loading}>
            Save changes
          </Button>
        </form>
      </Card>

      <Card padding="lg">
        <h2 className="section-title">Appearance</h2>
        <div className="mt-6 flex items-center justify-between rounded-xl border border-surface-200 bg-surface-50/50 px-5 py-4 dark:border-surface-700 dark:bg-surface-700/30">
          <span className="text-body font-medium text-surface-700 dark:text-surface-300">
            Dark mode
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            onClick={toggleDarkMode}
            className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${
              darkMode ? 'bg-accent-500' : 'bg-surface-300 dark:bg-surface-600'
            }`}
          >
            <motion.span
              layout
              className="absolute top-1.5 h-4 w-4 rounded-full bg-white shadow-soft"
              animate={{ x: darkMode ? 20 : 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{ left: '0.25rem' }}
            />
          </button>
        </div>
      </Card>
    </motion.div>
  )
}
