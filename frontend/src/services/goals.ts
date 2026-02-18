import { api } from './api'
import type { Goal, Subtask } from '@/types'

function asArray<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data
  return Array.isArray((data as { results?: T[] }).results) ? (data as { results: T[] }).results : []
}

export const goalsService = {
  async list(params?: { status?: string }): Promise<Goal[]> {
    const { data } = await api.get<Goal[] | { results: Goal[] }>('/goals/', { params })
    return asArray(data)
  },

  async get(id: number): Promise<Goal> {
    const { data } = await api.get<Goal>(`/goals/${id}/`)
    return data
  },

  async create(payload: Partial<Goal>): Promise<Goal> {
    const { data } = await api.post<Goal>('/goals/', payload)
    return data
  },

  async update(id: number, payload: Partial<Goal>): Promise<Goal> {
    const { data } = await api.patch<Goal>(`/goals/${id}/`, payload)
    return data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/goals/${id}/`)
  },

  async addSubtask(goalId: number, title: string, order?: number): Promise<Subtask> {
    const { data } = await api.post<Subtask>(`/goals/${goalId}/subtasks/`, { title, order: order ?? 0 })
    return data
  },

  async toggleSubtask(goalId: number, subtaskId: number, completed: boolean): Promise<Goal> {
    const { data } = await api.patch<Goal>(`/goals/${goalId}/subtasks/${subtaskId}/toggle/`, { completed })
    return data
  },

  async updateSubtask(goalId: number, subtaskId: number, payload: { title?: string; order?: number }): Promise<Goal> {
    const { data } = await api.patch<Goal>(`/goals/${goalId}/subtasks/${subtaskId}/`, payload)
    return data
  },

  async deleteSubtask(goalId: number, subtaskId: number): Promise<void> {
    await api.delete(`/goals/${goalId}/subtasks/${subtaskId}/`)
  },
}
