import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast, getToasts } from '@/hooks/useToast'

const typeStyles = {
  success: 'bg-emerald-600 text-white shadow-soft',
  error: 'bg-red-600 text-white shadow-soft',
  info: 'bg-surface-800 text-white dark:bg-surface-700 shadow-soft',
}

export function ToastContainer() {
  const [toasts, setToasts] = useState(getToasts())
  const { setListener, remove } = useToast()

  useEffect(() => {
    setListener(setToasts)
  }, [setListener])

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`rounded-xl px-4 py-3 ${typeStyles[t.type]}`}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-body font-medium">{t.message}</span>
              <button
                type="button"
                onClick={() => remove(t.id)}
                className="opacity-80 hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
