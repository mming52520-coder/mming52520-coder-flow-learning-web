import { defineStore } from 'pinia'
import type { Evidence } from '../types/evidence'
import { today } from '../utils/date'
import { addItem, deleteItem, getList, STORAGE_KEYS, updateItem } from '../utils/storage'

export const useEvidenceStore = defineStore('evidence', {
  state: () => ({
    evidences: getList<Evidence>(STORAGE_KEYS.evidences),
  }),
  getters: {
    todayEvidence: (state) => state.evidences.find((evidence) => evidence.date === today()),
    latestEvidences: (state) => [...state.evidences].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
    latestNextSmallAction: (state) =>
      [...state.evidences]
        .filter((evidence) => evidence.nextSmallAction.trim())
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))[0]?.nextSmallAction,
  },
  actions: {
    addEvidence(evidence: Evidence) {
      addItem(STORAGE_KEYS.evidences, evidence)
      this.evidences = getList<Evidence>(STORAGE_KEYS.evidences)
    },
    updateEvidence(id: string, patch: Partial<Evidence>) {
      updateItem<Evidence>(STORAGE_KEYS.evidences, id, patch)
      this.evidences = getList<Evidence>(STORAGE_KEYS.evidences)
    },
    deleteEvidence(id: string) {
      deleteItem<Evidence>(STORAGE_KEYS.evidences, id)
      this.evidences = getList<Evidence>(STORAGE_KEYS.evidences)
    },
  },
})
