import { api } from './api'
import type { DashboardStats, HeatmapResponse, MonthlyStats, ProgressTrendPoint } from '@/types'

export const progressService = {
  async dashboardStats(): Promise<DashboardStats> {
    const { data } = await api.get<DashboardStats>('/progress/dashboard/')
    return data
  },

  async heatmap(): Promise<HeatmapResponse> {
    const { data } = await api.get<HeatmapResponse>('/progress/heatmap/')
    return data
  },

  async monthlyStats(year: number, month: number): Promise<MonthlyStats> {
    const { data } = await api.get<MonthlyStats>(`/progress/monthly/${year}/${month}/`)
    return data
  },

  async goalTrend(goalId: number, days = 30): Promise<{ data: ProgressTrendPoint[] }> {
    const { data } = await api.get<{ data: ProgressTrendPoint[] }>(
      `/progress/goal/${goalId}/trend/`,
      { params: { days } }
    )
    return data
  },
}
