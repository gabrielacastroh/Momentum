import { motion } from 'framer-motion'

interface ProgressBarProps {
  value: number
  max?: number
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  barClassName?: string
}

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3',
}

export function ProgressBar({
  value,
  max = 100,
  showLabel = true,
  size = 'md',
  className = '',
  barClassName = '',
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))
  const isComplete = percent >= 100

  return (
    <div className={`w-full ${className}`}>
      <div
        className={`w-full overflow-hidden rounded-full bg-surface-100 dark:bg-surface-700/80 ${sizeClasses[size]} shadow-inner-soft`}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={`h-full rounded-full ${isComplete
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 dark:from-emerald-500 dark:to-emerald-600'
            : 'bg-gradient-to-r from-accent-500 to-accent-400 dark:from-accent-500 dark:to-accent-600'
          } ${barClassName}`}
        />
      </div>
      {showLabel && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-2 text-caption font-medium text-surface-500 dark:text-surface-400"
        >
          {Math.round(percent)}% complete
        </motion.p>
      )}
    </div>
  )
}
