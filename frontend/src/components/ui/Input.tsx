import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="mb-2 block text-caption font-medium text-surface-700 dark:text-surface-300">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`
            w-full rounded-xl border bg-white px-4 py-3 text-body text-surface-900
            placeholder:text-surface-400
            focus:outline-none focus:ring-2 focus:ring-accent-500/40 focus:border-accent-500
            dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500
            disabled:opacity-50
            transition-shadow duration-200
            ${error ? 'border-red-500 dark:border-red-500' : 'border-surface-200 dark:border-surface-600'}
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-caption text-red-500 dark:text-red-400">{error}</p>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'
