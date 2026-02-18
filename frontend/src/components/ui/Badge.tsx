import { motion } from 'framer-motion'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'info'
  className?: string
}

const variants = {
  default:
    'bg-surface-100 text-surface-600 dark:bg-surface-700 dark:text-surface-300',
  success:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  warning:
    'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  info: 'bg-accent-50 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300',
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <motion.span
      initial={{ scale: 0.96, opacity: 0.9 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-overline font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </motion.span>
  )
}
