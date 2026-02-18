export interface User {
  id: number
  email: string
  username: string
  date_joined: string
}

export type GoalStatus = 'active' | 'completed' | 'archived'

export interface Subtask {
  id: number
  title: string
  completed: boolean
  completed_at: string | null
  order: number
  created_at: string
}

export interface Goal {
  id: number
  title: string
  description: string
  category: string
  target_date: string | null
  status: GoalStatus
  progress_percent: number
  subtasks_count?: number
  subtasks?: Subtask[]
  created_at: string
  updated_at?: string
}

export interface DashboardStats {
  current_streak: number
  longest_streak: number
}

export interface HeatmapResponse {
  start: string
  end: string
  data: Record<string, number>
}

export interface MonthlyStats {
  goals_completed: number
  year: number
  month: number
}

export interface ProgressTrendPoint {
  recorded_at: string
  progress_percent: number
}

export interface AuthTokens {
  access: string
  refresh: string
  user: User
}
