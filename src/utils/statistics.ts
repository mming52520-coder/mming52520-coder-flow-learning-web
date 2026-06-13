import type { FlowSession } from '../types/flow'
import { diffDays, getLastNDays, today } from './date'

export function calculateStreak(sessions: FlowSession[]): number {
  const completedDates = new Set(sessions.filter((item) => item.completed).map((item) => item.date))
  let streak = 0
  let cursor = today()

  while (completedDates.has(cursor)) {
    streak += 1
    const date = new Date(`${cursor}T00:00:00`)
    date.setDate(date.getDate() - 1)
    cursor = date.toISOString().slice(0, 10)
  }

  return streak
}

export function calculateLast7DaysCompletion(sessions: FlowSession[]) {
  const days = getLastNDays(7)
  return days.map((date) => ({
    date,
    completed: sessions.some((session) => session.date === date && session.completed) ? 1 : 0,
  }))
}

export function calculateLast7DaysMoodTrend(sessions: FlowSession[]) {
  const days = getLastNDays(7)
  return days.map((date) => {
    const session = sessions.find((item) => item.date === date && item.completed)
    return {
      date,
      anxietyLevel: session?.anxietyLevel ?? 0,
      focusLevel: session?.focusLevel ?? 0,
      escapeLevel: session?.escapeLevel ?? 0,
    }
  })
}

export function calculateTotalMinutes(sessions: FlowSession[]): number {
  return sessions.reduce((sum, session) => sum + (session.completed ? session.totalMinutes : 0), 0)
}

export function calculateGrowthPlanDay(planStartDate: string): number {
  if (!planStartDate) return 1
  return Math.min(Math.max(diffDays(planStartDate, today()) + 1, 1), 90)
}

export function getGrowthStage(day: number): string {
  if (day <= 14) return '恢复自我信任'
  if (day <= 30) return '训练心流'
  if (day <= 60) return '形成能力项目'
  return '建立长期系统'
}
