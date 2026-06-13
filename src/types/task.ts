export interface LearningTask {
  id: string
  title: string
  description: string
  mainProject: string
  stage: string
  status: 'todo' | 'doing' | 'done' | 'paused' | 'abandoned'
  priority: 'low' | 'medium' | 'high'
  plannedDate: string
  completedDate?: string
  outputType: 'note' | 'code' | 'report' | 'experiment' | 'ppt' | 'other'
  outputLink?: string
  createdAt: string
  updatedAt: string
}
