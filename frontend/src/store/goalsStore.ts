import { create } from 'zustand'
import type { Goal } from '@/types'
import { goalsService } from '@/services/goals'

interface GoalsState {
  goals: Goal[]
  loading: boolean
  setGoals: (goals: Goal[]) => void
  fetchGoals: (params?: { status?: string }) => Promise<void>
  addGoal: (payload: Partial<Goal>) => Promise<Goal>
  updateGoal: (id: number, payload: Partial<Goal>) => Promise<Goal>
  removeGoal: (id: number) => Promise<void>
  setGoal: (goal: Goal) => void
}

export const useGoalsStore = create<GoalsState>((set, get) => ({
  goals: [],
  loading: false,
  setGoals: (goals) => set({ goals }),
  fetchGoals: async (params) => {
    set({ loading: true })
    try {
      const goals = await goalsService.list(params)
      set({ goals, loading: false })
    } catch {
      set({ loading: false })
    }
  },
  addGoal: async (payload) => {
    const goal = await goalsService.create(payload)
    set((s) => ({ goals: [goal, ...s.goals] }))
    return goal
  },
  updateGoal: async (id, payload) => {
    const goal = await goalsService.update(id, payload)
    set((s) => ({
      goals: s.goals.map((g) => (g.id === id ? goal : g)),
    }))
    return goal
  },
  removeGoal: async (id) => {
    await goalsService.delete(id)
    set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }))
  },
  setGoal: (goal) => {
    set((s) => ({
      goals: s.goals.map((g) => (g.id === goal.id ? goal : g)),
    }))
  },
}))
