import { defineStore } from 'pinia'
import type { LearningTask } from '../types/task'
import { today } from '../utils/date'
import { addItem, deleteItem, getList, STORAGE_KEYS, updateItem } from '../utils/storage'

export const useTaskStore = defineStore('task', {
  state: () => ({
    tasks: getList<LearningTask>(STORAGE_KEYS.tasks),
  }),
  getters: {
    todayTasks: (state) => state.tasks.filter((task) => task.plannedDate === today()),
    completedTasks: (state) => state.tasks.filter((task) => task.status === 'done'),
  },
  actions: {
    addTask(task: LearningTask) {
      addItem(STORAGE_KEYS.tasks, task)
      this.tasks = getList<LearningTask>(STORAGE_KEYS.tasks)
    },
    updateTask(id: string, patch: Partial<LearningTask>) {
      updateItem<LearningTask>(STORAGE_KEYS.tasks, id, patch)
      this.tasks = getList<LearningTask>(STORAGE_KEYS.tasks)
    },
    deleteTask(id: string) {
      deleteItem<LearningTask>(STORAGE_KEYS.tasks, id)
      this.tasks = getList<LearningTask>(STORAGE_KEYS.tasks)
    },
    changeTaskStatus(id: string, status: LearningTask['status']) {
      this.updateTask(id, {
        status,
        completedDate: status === 'done' ? today() : undefined,
        updatedAt: new Date().toISOString(),
      })
    },
  },
})
