export interface AffirmationRecord {
  id: string
  date: string
  targetPerson: string
  wantedAffirmation: string
  insecuritySource: string
  completedFacts: string
  realNeed: 'affirmation' | 'advice' | 'information' | 'resource'
  transformedQuestion: string
  delayedMinutes: number
  completed: boolean
  createdAt: string
  updatedAt: string
}
