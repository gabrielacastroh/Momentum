import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconGoal } from '@/components/icons/EmptyStateIcons'
import { useGoalsStore } from '@/store/goalsStore'
import { useToast } from '@/hooks/useToast'
import { CreateGoalModal } from './CreateGoalModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import type { Goal, GoalStatus } from '@/types'

const statusVariant: Record<GoalStatus, 'default' | 'success' | 'warning' | 'info'> = {
  active: 'info',
  completed: 'success',
  archived: 'default',
}

const filters: { value: GoalStatus | 'all'; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
]

export function GoalsPage() {
  const { goals, loading, fetchGoals, addGoal, removeGoal, updateGoal } = useGoalsStore()
  const { success, error: showError } = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [goalToDelete, setGoalToDelete] = useState<Goal | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [filter, setFilter] = useState<GoalStatus | 'all'>('active')

  useEffect(() => {
    fetchGoals(filter === 'all' ? undefined : { status: filter })
  }, [fetchGoals, filter])

  const displayedGoals =
    filter === 'all' ? goals : goals.filter((g) => g.status === filter)

  const handleCreate = async (payload: Partial<Goal>) => {
    try {
      await addGoal(payload)
      success('Goal created')
      setModalOpen(false)
    } catch {
      showError('Failed to create goal')
    }
  }

  const handleDeleteClick = (goal: Goal) => {
    setGoalToDelete(goal)
  }

  const handleDeleteConfirm = async () => {
    if (!goalToDelete) return
    setDeleting(true)
    try {
      await removeGoal(goalToDelete.id)
      success('Goal deleted')
      setGoalToDelete(null)
    } catch {
      showError('Failed to delete goal')
    } finally {
      setDeleting(false)
    }
  }

  const handleArchive = async (goal: Goal) => {
    try {
      await updateGoal(goal.id, { status: 'archived' })
      success('Goal archived')
    } catch {
      showError('Failed to archive goal')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="space-y-section"
    >
      <header className="page-header flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Goals</h1>
          <p className="page-description">
            Track and manage your goals. Break them into subtasks and watch progress grow.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} size="md">
          New goal
        </Button>
      </header>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`
              rounded-xl px-4 py-2.5 text-caption font-medium capitalize transition-all duration-200
              ${filter === f.value
                ? 'bg-surface-900 text-white shadow-soft dark:bg-surface-100 dark:text-surface-900'
                : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-700 dark:text-surface-400 dark:hover:bg-surface-600 dark:hover:text-surface-200'}
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : displayedGoals.length === 0 ? (
        <EmptyState
          icon={<IconGoal />}
          title="No goals yet"
          description="Create your first goal to start measuring progress and building consistency."
          action={
            <Button onClick={() => setModalOpen(true)}>Create goal</Button>
          }
        />
      ) : (
        <motion.div
          layout
          className="grid gap-5 md:grid-cols-2"
          initial="hidden"
          animate="show"
          variants={{
            show: { transition: { staggerChildren: 0.04 } },
            hidden: {},
          }}
        >
          <AnimatePresence mode="popLayout">
            {displayedGoals.map((goal, i) => (
              <motion.div
                key={goal.id}
                layout
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0 },
                }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
              >
                <Card padding="md" hover className="h-full flex flex-col">
                  <div className="flex flex-1 flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/goals/${goal.id}`}
                        className="min-w-0 flex-1 font-semibold text-surface-900 hover:text-accent-600 dark:text-surface-100 dark:hover:text-accent-400 transition-colors line-clamp-2"
                      >
                        {goal.title}
                      </Link>
                      <Badge variant={statusVariant[goal.status]} className="shrink-0">
                        {goal.status}
                      </Badge>
                    </div>
                    {goal.description && (
                      <p className="line-clamp-2 text-body text-surface-500 dark:text-surface-400">
                        {goal.description}
                      </p>
                    )}
                    {goal.category && (
                      <p className="text-overline text-surface-400 dark:text-surface-500">
                        {goal.category}
                      </p>
                    )}
                    <ProgressBar value={goal.progress_percent} size="sm" className="mt-auto" />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-surface-100 pt-4 dark:border-surface-700">
                    <Link to={`/goals/${goal.id}`}>
                      <Button variant="ghost" size="sm">Open</Button>
                    </Link>
                    {goal.status !== 'archived' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-surface-600 dark:text-surface-400"
                        onClick={() => handleArchive(goal)}
                      >
                        Archive
                      </Button>
                    )}
                    {goal.status !== 'completed' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                        onClick={() => handleDeleteClick(goal)}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <CreateGoalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />

      <ConfirmModal
        open={!!goalToDelete}
        onClose={() => !deleting && setGoalToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Eliminar goal"
        description={
          goalToDelete
            ? `¿Estás seguro de que quieres eliminar "${goalToDelete.title}"? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="danger"
        loading={deleting}
      />
    </motion.div>
  )
}
