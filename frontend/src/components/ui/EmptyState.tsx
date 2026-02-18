import { motion } from 'framer-motion'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  variant?: 'default' | 'compact'
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  variant = 'default',
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-surface-200 dark:border-surface-600 bg-surface-50/80 dark:bg-surface-800/50 ${
        variant === 'compact' ? 'py-12 px-6' : 'py-20 px-8'
      }`}
    >
      {icon && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.05 }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-100 dark:bg-surface-700/80 text-surface-400 dark:text-surface-500"
        >
          {icon}
        </motion.div>
      )}
      <h3 className="text-subtitle font-semibold text-surface-800 dark:text-surface-200">
        {title}
      </h3>
      {description && (
        <p className="mt-3 max-w-sm text-body text-surface-500 dark:text-surface-400">
          {description}
        </p>
      )}
      {action && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="mt-8"
        >
          {action}
        </motion.div>
      )}
    </motion.div>
  )
}
