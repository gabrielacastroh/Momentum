import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { progressService } from '@/services/progress'
import type { HeatmapResponse, MonthlyStats } from '@/types'

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
}

export function StatsPage() {
  const [heatmap, setHeatmap] = useState<HeatmapResponse | null>(null)
  const [monthly, setMonthly] = useState<MonthlyStats[]>([])
  const [streak, setStreak] = useState<{ current_streak: number; longest_streak: number } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const now = new Date()
        const [hm, stats, dash] = await Promise.all([
          progressService.heatmap(),
          Promise.all(
            [0, 1, 2, 3, 4, 5].map((i) => {
              const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
              return progressService.monthlyStats(d.getFullYear(), d.getMonth() + 1)
            })
          ),
          progressService.dashboardStats(),
        ])
        setHeatmap(hm)
        setMonthly(stats.reverse())
        setStreak(dash)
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
          <Skeleton className="mb-2 h-9 w-48 rounded-lg" />
          <Skeleton className="h-5 w-80 rounded-lg" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    )
  }

  const barData = monthly.map((m) => ({
    name: MONTHS[m.month - 1],
    completed: m.goals_completed,
  }))

  const start = heatmap ? new Date(heatmap.start) : null
  const end = heatmap ? new Date(heatmap.end) : null
  const days: { date: string; count: number }[] = []
  if (start && end && heatmap) {
    const d = new Date(start)
    while (d <= end) {
      const key = d.toISOString().slice(0, 10)
      days.push({ date: key, count: heatmap.data[key] ?? 0 })
      d.setDate(d.getDate() + 1)
    }
  }

  const weekCount = Math.ceil(days.length / 7)
  const grid: number[][] = Array.from({ length: 7 }, () => Array(weekCount).fill(0))
  days.forEach((day, i) => {
    const d = new Date(day.date)
    const dayOfWeek = d.getDay()
    const weekIndex = Math.floor(i / 7)
    if (weekIndex < weekCount) grid[dayOfWeek][weekIndex] = day.count
  })

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="space-y-section"
    >
      <header className="page-header">
        <h1 className="page-title">Statistics</h1>
        <p className="page-description">
          Your activity and progress over time. Streaks and monthly completion trends.
        </p>
      </header>

      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-5 md:grid-cols-2"
      >
        <motion.div variants={item}>
          <Card padding="lg" hover>
            <p className="section-label">Current streak</p>
            <p className="mt-2 text-[2rem] font-semibold tracking-tight text-surface-900 dark:text-surface-100">
              {streak?.current_streak ?? 0}
              <span className="ml-1 text-subtitle font-normal text-surface-500 dark:text-surface-400">
                days
              </span>
            </p>
          </Card>
        </motion.div>
        <motion.div variants={item}>
          <Card padding="lg" hover>
            <p className="section-label">Longest streak</p>
            <p className="mt-2 text-[2rem] font-semibold tracking-tight text-surface-900 dark:text-surface-100">
              {streak?.longest_streak ?? 0}
              <span className="ml-1 text-subtitle font-normal text-surface-500 dark:text-surface-400">
                days
              </span>
            </p>
          </Card>
        </motion.div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        <Card padding="lg">
          <h2 className="section-title">Goals completed per month</h2>
          <p className="mt-1 text-caption text-surface-500 dark:text-surface-400">
            Last 6 months
          </p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-surface-200 dark:stroke-surface-600"
                />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(0,0,0,0.06)',
                  }}
                />
                <Bar
                  dataKey="completed"
                  fill="rgb(14, 165, 233)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.35 }}
      >
        <Card padding="lg">
          <h2 className="section-title">Activity heatmap</h2>
          <p className="mt-1 text-caption text-surface-500 dark:text-surface-400">
            Days with activity in the last year
          </p>
          <div className="mt-6 flex gap-1 overflow-x-auto pb-2">
            {grid[0].map((_, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-1">
                {grid.map((row, rowIdx) => {
                  const count = row[colIdx] ?? 0
                  return (
                    <motion.div
                      key={`${rowIdx}-${colIdx}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: (colIdx * 7 + rowIdx) * 0.0015 }}
                      className={`h-3 w-3 min-w-[12px] rounded-[4px] transition-colors duration-200 ${
                        count > 0
                          ? 'bg-accent-500 hover:bg-accent-600'
                          : 'bg-surface-100 dark:bg-surface-700'
                      }`}
                      title={count > 0 ? `${count} activities` : 'No activity'}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </Card>
      </motion.section>
    </motion.div>
  )
}
