import { forwardRef } from 'react'
import { motion } from 'framer-motion'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
}

const variants = {
  primary:
    'bg-surface-900 text-white hover:bg-surface-800 active:bg-surface-900 dark:bg-surface-100 dark:text-surface-900 dark:hover:bg-surface-200 dark:active:bg-surface-100 shadow-soft',
  secondary:
    'bg-surface-100 text-surface-900 hover:bg-surface-200 dark:bg-surface-700 dark:text-surface-100 dark:hover:bg-surface-600 border border-surface-200/80 dark:border-surface-600',
  ghost:
    'bg-transparent text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700/80',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-soft',
}

const sizes = {
  sm: 'px-3.5 py-2 text-caption font-medium rounded-xl',
  md: 'px-5 py-2.5 text-body font-medium rounded-xl',
  lg: 'px-6 py-3 text-subtitle font-medium rounded-xl',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading,
      fullWidth,
      className = '',
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className={`
          inline-flex items-center justify-center gap-2
          focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-surface-800
          disabled:opacity-50 disabled:pointer-events-none
          transition-colors duration-200
          ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}
        `}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          children
        )}
      </motion.button>
    )
  }
)
Button.displayName = 'Button'
