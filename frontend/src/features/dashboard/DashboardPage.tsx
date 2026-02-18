import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconGoalsList } from '@/components/icons/EmptyStateIcons'
import { progressService } from '@/services/progress'
import { goalsService } from '@/services/goals'
import type { DashboardStats } from '@/types'
import type { Goal } from '@/types'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, g] = await Promise.all([
          progressService.dashboardStats(),
          goalsService.list({ status: 'active' }),
        ])
        setStats(s)
        setGoals(g)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="space-y-section">
        <div className="page-header">
          <Skeleton className="mb-2 h-9 w-56 rounded-lg" />
          <Skeleton className="h-5 w-80 rounded-lg" />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    )
  }

  const activeGoals = Array.isArray(goals) ? goals.slice(0, 5) : []

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-section"
    >
      <header className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-description">
          Your progress at a glance. Keep your streak alive and track active goals.
        </p>
      </header>

      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-5 md:grid-cols-3"
      >
        <motion.div variants={item}>
          <Card padding="lg" hover className="h-full">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-label">Current streak</p>
                <p className="mt-2 text-[2rem] font-semibold tracking-tight text-surface-900 dark:text-surface-100">
                  {stats?.current_streak ?? 0}
                  <span className="ml-1 text-subtitle font-normal text-surface-500 dark:text-surface-400">
                    days
                  </span>
                </p>
              </div>
              <span className="text-3xl opacity-90" aria-hidden>🔥</span>
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card padding="lg" hover className="h-full">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-label">Longest streak</p>
                <p className="mt-2 text-[2rem] font-semibold tracking-tight text-surface-900 dark:text-surface-100">
                  {stats?.longest_streak ?? 0}
                  <span className="ml-1 text-subtitle font-normal text-surface-500 dark:text-surface-400">
                    days
                  </span>
                </p>
              </div>
              <span className="text-3xl opacity-90" aria-hidden>⭐</span>
            </div>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card padding="lg" hover className="h-full">
            <div>
              <p className="section-label">Active goals</p>
              <p className="mt-2 text-[2rem] font-semibold tracking-tight text-surface-900 dark:text-surface-100">
                {goals.length}
              </p>
            </div>
          </Card>
        </motion.div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.35 }}
      >
        <Card padding="lg">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="section-title">Active goals</h2>
            <Link to="/goals">
              <Button variant="secondary" size="sm">View all</Button>
            </Link>
          </div>
          {activeGoals.length === 0 ? (
            <EmptyState
              icon={<IconGoalsList />}
              title="No active goals"
              description="Create a goal to start tracking your progress and building momentum."
              action={
                <Link to="/goals">
                  <Button>Create goal</Button>
                </Link>
              }
            />
          ) : (
            <ul className="space-y-1">
              {activeGoals.map((goal, i) => (
                <motion.li
                  key={goal.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.25 }}
                >
                  <Link
                    to={`/goals/${goal.id}`}
                    className="block rounded-xl p-4 transition-colors duration-200 hover:bg-surface-50 dark:hover:bg-surface-700/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-surface-900 dark:text-surface-100 truncate">
                          {goal.title}
                        </h3>
                        {goal.category && (
                          <p className="mt-0.5 text-caption text-surface-500 dark:text-surface-400">
                            {goal.category}
                          </p>
                        )}
                      </div>
                      <span className="text-subtitle font-semibold tabular-nums text-surface-600 dark:text-surface-300 shrink-0">
                        {goal.progress_percent}%
                      </span>
                    </div>
                    <ProgressBar
                      value={goal.progress_percent}
                      showLabel={false}
                      size="sm"
                      className="mt-4"
                    />
                  </Link>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>
      </motion.section>
    </motion.div>
  )
}
