import { createPortal } from 'react-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  title: z.string().min(1, 'Title required'),
  description: z.string().optional(),
  category: z.string().optional(),
  target_date: z.string().optional(),
  status: z.enum(['active', 'completed', 'archived']).optional(),
})

type FormData = z.infer<typeof schema>

interface CreateGoalModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (data: FormData) => Promise<void>
}

export function CreateGoalModal({ open, onClose, onSubmit }: CreateGoalModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'active' },
  })

  const handleClose = () => {
    reset()
    onClose()
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] min-h-screen min-w-full bg-surface-900/50 backdrop-blur-md"
            onClick={handleClose}
            style={{ top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto pointer-events-none" style={{ top: 0, left: 0, right: 0, bottom: 0 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="my-8 flex w-full max-w-md flex-col rounded-2xl border border-surface-200/80 bg-white shadow-soft-lg dark:border-surface-700 dark:bg-surface-800 pointer-events-auto min-h-0 max-h-[calc(100vh-4rem)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-6 pt-6 pb-2">
                <h2 className="text-xl font-semibold text-surface-900 dark:text-surface-100">New goal</h2>
                <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
                  Add a goal and break it into subtasks to track progress.
                </p>
              </div>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex min-h-0 flex-1 flex-col overflow-hidden"
              >
                <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-6 py-4 space-y-4">
                  <Input
                    label="Title"
                    placeholder="e.g. Run 5k, Ship feature"
                    error={errors.title?.message}
                    {...register('title')}
                  />
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-surface-700 dark:text-surface-300">
                      Description (optional)
                    </label>
                    <textarea
                      className="w-full rounded-xl border border-surface-200 bg-white px-4 py-2.5 text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-accent-500/40 dark:border-surface-600 dark:bg-surface-800 dark:text-surface-100"
                      placeholder="What does success look like?"
                      rows={2}
                      {...register('description')}
                    />
                  </div>
                  <Input
                    label="Category (optional)"
                    placeholder="e.g. Health, Work"
                    {...register('category')}
                  />
                  <Input
                    label="Target date (optional)"
                    type="date"
                    {...register('target_date')}
                  />
                </div>
                <div className="shrink-0 flex gap-3 border-t border-surface-200 bg-white px-6 py-4 dark:border-surface-700 dark:bg-surface-800">
                  <Button type="button" variant="secondary" fullWidth onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button type="submit" fullWidth loading={isSubmitting}>
                    Create goal
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
