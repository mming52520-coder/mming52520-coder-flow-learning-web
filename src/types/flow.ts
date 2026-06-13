export interface FlowSession {
  id: string
  date: string
  goal: string
  difficulty: 'too_easy' | 'suitable' | 'too_hard'
  anxietyLevel: number
  focusLevel: number
  escapeLevel: number
  firstFocusMinutes: number
  secondFocusMinutes: number
  totalMinutes: number
  completedContent: string
  blockedContent: string
  solvedContent: string
  outputContent: string
  evidence: string
  completed: boolean
  createdAt: string
  updatedAt: string
}
