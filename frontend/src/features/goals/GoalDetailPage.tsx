import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconNotFound } from '@/components/icons/EmptyStateIcons'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { EditGoalModal } from '@/features/goals/EditGoalModal'
import { goalsService } from '@/services/goals'
import { progressService } from '@/services/progress'
import { useGoalsStore } from '@/store/goalsStore'
import { useToast } from '@/hooks/useToast'
import type { Goal, Subtask, ProgressTrendPoint } from '@/types'
import { format } from '@/utils/date'

export function GoalDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { setGoal, updateGoal } = useGoalsStore()
  const { success, error: showError } = useToast()
  const [goal, setGoalLocal] = useState<Goal | null>(null)
  const [trend, setTrend] = useState<ProgressTrendPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [addingSubtask, setAddingSubtask] = useState(false)
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [editGoalModalOpen, setEditGoalModalOpen] = useState(false)
  const [editingSubtaskId, setEditingSubtaskId] = useState<number | null>(null)
  const [editSubtaskTitle, setEditSubtaskTitle] = useState('')
  const [subtaskToDelete, setSubtaskToDelete] = useState<Subtask | null>(null)
  const [deletingSubtask, setDeletingSubtask] = useState(false)

  const goalId = id ? parseInt(id, 10) : NaN

  useEffect(() => {
    if (!id || isNaN(goalId)) {
      setLoading(false)
      return
    }
    const load = async () => {
      try {
        const [g, t] = await Promise.all([
          goalsService.get(goalId),
          progressService.goalTrend(goalId, 30),
        ])
        setGoalLocal(g)
        setTrend(t.data || [])
      } catch {
        setGoalLocal(null)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, goalId])

  const handleToggleSubtask = async (subtaskId: number, completed: boolean) => {
    if (!goal) return
    try {
      const updated = await goalsService.toggleSubtask(goal.id, subtaskId, completed)
      setGoalLocal(updated)
      setGoal(updated)
      success(completed ? 'Subtask completed' : 'Subtask unchecked')
    } catch {
      showError('Failed to update')
    }
  }

  const handleArchive = async () => {
    if (!goal) return
    try {
      await updateGoal(goal.id, { status: 'archived' })
      setGoalLocal((g) => (g ? { ...g, status: 'archived' } : null))
      success('Goal archived')
      navigate('/goals')
    } catch {
      showError('Failed to archive goal')
    }
  }

  const handleAddSubtask = async () => {
    const title = newSubtaskTitle.trim()
    if (!title || !goal) return
    setAddingSubtask(true)
    try {
      const updated = await goalsService.get(goal.id)
      await goalsService.addSubtask(goal.id, title, (updated.subtasks?.length ?? 0))
      const refetched = await goalsService.get(goal.id)
      setGoalLocal(refetched)
      setGoal(refetched)
      setNewSubtaskTitle('')
      success('Subtask added')
    } catch {
      showError('Failed to add subtask')
    } finally {
      setAddingSubtask(false)
    }
  }

  const handleEditGoal = async (data: { title?: string; description?: string; category?: string; target_date?: string; status?: string }) => {
    if (!goal) return
    try {
      const updated = await updateGoal(goal.id, data)
      setGoalLocal(updated)
      setGoal(updated)
      success('Goal updated')
      setEditGoalModalOpen(false)
    } catch {
      showError('Failed to update goal')
    }
  }

  const handleStartEditSubtask = (st: Subtask) => {
    setEditingSubtaskId(st.id)
    setEditSubtaskTitle(st.title)
  }

  const handleCancelEditSubtask = () => {
    setEditingSubtaskId(null)
    setEditSubtaskTitle('')
  }

  const handleSaveSubtask = async () => {
    if (!goal || editingSubtaskId == null) return
    const title = editSubtaskTitle.trim()
    if (!title) return
    try {
      const updated = await goalsService.updateSubtask(goal.id, editingSubtaskId, { title })
      setGoalLocal(updated)
      setGoal(updated)
      setEditingSubtaskId(null)
      setEditSubtaskTitle('')
      success('Subtask updated')
    } catch {
      showError('Failed to update subtask')
    }
  }

  const handleDeleteSubtaskConfirm = async () => {
    if (!goal || !subtaskToDelete) return
    setDeletingSubtask(true)
    try {
      await goalsService.deleteSubtask(goal.id, subtaskToDelete.id)
      const refetched = await goalsService.get(goal.id)
      setGoalLocal(refetched)
      setGoal(refetched)
      setSubtaskToDelete(null)
      success('Subtask deleted')
    } catch {
      showError('Failed to delete subtask')
    } finally {
      setDeletingSubtask(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-section">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    )
  }

  if (!goal) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-24"
      >
        <EmptyState
          icon={<IconNotFound />}
          title="Goal not found"
          description="This goal may have been removed or you don't have access to it."
          action={
            <Button onClick={() => navigate('/goals')}>Back to goals</Button>
          }
          variant="compact"
        />
      </motion.div>
    )
  }

  const chartData = trend.map((p) => ({
    date: format(p.recorded_at, 'short'),
    progress: p.progress_percent,
  }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="space-y-section"
    >
      <header className="page-header">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/goals')}
            className="-ml-1"
          >
            ← Back
          </Button>
          {goal.status !== 'archived' && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="text-surface-600 dark:text-surface-400"
                onClick={() => setEditGoalModalOpen(true)}
              >
                Edit goal
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-surface-600 dark:text-surface-400"
                onClick={handleArchive}
              >
                Archive
              </Button>
            </>
          )}
        </div>
        <h1 className="page-title">{goal.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant={goal.status === 'completed' ? 'success' : goal.status === 'archived' ? 'default' : 'info'}>
            {goal.status}
          </Badge>
          {goal.category && (
            <span className="text-caption text-surface-500 dark:text-surface-400">
              {goal.category}
            </span>
          )}
        </div>
      </header>

      <Card padding="md">
        <p className="section-label">Progress</p>
        <ProgressBar value={goal.progress_percent} size="lg" className="mt-3" />
      </Card>

      {goal.description && (
        <Card padding="md">
          <p className="section-label">Description</p>
          <p className="mt-3 text-body text-surface-700 dark:text-surface-300 leading-relaxed">
            {goal.description}
          </p>
        </Card>
      )}

      <Card padding="lg">
        <h2 className="section-title">Subtasks</h2>
        <div className="mt-5 flex gap-3">
          <input
            type="text"
            placeholder="Add a subtask..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
            className="flex-1 rounded-xl border border-surface-200 bg-white px-4 py-3 text-body text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-accent-500/40 focus:border-accent-500 dark:border-surface-600 dark:bg-surface-800 dark:text-surface-100 dark:placeholder:text-surface-500 transition-shadow"
          />
          <Button
            onClick={handleAddSubtask}
            loading={addingSubtask}
            disabled={!newSubtaskTitle.trim()}
          >
            Add
          </Button>
        </div>
        <ul className="mt-6 space-y-2">
          {(goal.subtasks ?? []).map((st: Subtask) => (
            <motion.li
              key={st.id}
              layout
              className="flex items-center gap-3 rounded-xl border border-surface-100 py-3.5 px-4 dark:border-surface-700 transition-colors hover:bg-surface-50 dark:hover:bg-surface-700/30"
            >
              <input
                type="checkbox"
                checked={st.completed}
                onChange={() => handleToggleSubtask(st.id, !st.completed)}
                className="h-4 w-4 shrink-0 rounded border-surface-300 text-accent-600 focus:ring-2 focus:ring-accent-500/40"
              />
              {editingSubtaskId === st.id ? (
                <>
                  <input
                    type="text"
                    value={editSubtaskTitle}
                    onChange={(e) => setEditSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveSubtask()
                      if (e.key === 'Escape') handleCancelEditSubtask()
                    }}
                    autoFocus
                    className="flex-1 rounded-lg border border-surface-200 bg-white px-3 py-2 text-body text-surface-900 focus:outline-none focus:ring-2 focus:ring-accent-500/40 dark:border-surface-600 dark:bg-surface-800 dark:text-surface-100"
                  />
                  <Button variant="ghost" size="sm" onClick={handleSaveSubtask}>
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleCancelEditSubtask}>
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <span
                    className={
                      st.completed
                        ? 'flex-1 min-w-0 text-body text-surface-500 line-through dark:text-surface-400'
                        : 'flex-1 min-w-0 text-body font-medium text-surface-900 dark:text-surface-100'
                    }
                  >
                    {st.title}
                  </span>
                  {goal.status !== 'archived' && (
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-surface-500 hover:text-surface-700 dark:text-surface-400"
                        onClick={() => handleStartEditSubtask(st)}
                        aria-label="Edit subtask"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                        onClick={() => setSubtaskToDelete(st)}
                        aria-label="Delete subtask"
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </>
              )}
            </motion.li>
          ))}
        </ul>
      </Card>

      <EditGoalModal
        open={editGoalModalOpen}
        goal={goal}
        onClose={() => setEditGoalModalOpen(false)}
        onSubmit={handleEditGoal}
      />

      <ConfirmModal
        open={!!subtaskToDelete}
        onClose={() => !deletingSubtask && setSubtaskToDelete(null)}
        onConfirm={handleDeleteSubtaskConfirm}
        title="Eliminar subtarea"
        description={
          subtaskToDelete
            ? `¿Eliminar "${subtaskToDelete.title}"? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="danger"
        loading={deletingSubtask}
      />

      {chartData.length > 0 && (
        <Card padding="lg">
          <h2 className="section-title">Progress trend</h2>
          <p className="mt-1 text-caption text-surface-500 dark:text-surface-400">
            Last 30 days
          </p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="stroke-surface-200 dark:stroke-surface-600"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  className="text-surface-500"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                  className="text-surface-500"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid var(--tw-border-opacity, 1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="progress"
                  stroke="rgb(14, 165, 233)"
                  strokeWidth={2}
                  dot={false}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </motion.div>
  )
}
