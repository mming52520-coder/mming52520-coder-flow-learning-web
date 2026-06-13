import { defineStore } from 'pinia'
import type { AffirmationRecord } from '../types/affirmation'
import { addItem, deleteItem, getList, STORAGE_KEYS, updateItem } from '../utils/storage'

export const useAffirmationStore = defineStore('affirmation', {
  state: () => ({
    records: getList<AffirmationRecord>(STORAGE_KEYS.affirmationRecords),
  }),
  getters: {
    latestRecords: (state) => [...state.records].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
  },
  actions: {
    addRecord(record: AffirmationRecord) {
      addItem(STORAGE_KEYS.affirmationRecords, record)
      this.records = getList<AffirmationRecord>(STORAGE_KEYS.affirmationRecords)
    },
    updateRecord(id: string, patch: Partial<AffirmationRecord>) {
      updateItem<AffirmationRecord>(STORAGE_KEYS.affirmationRecords, id, patch)
      this.records = getList<AffirmationRecord>(STORAGE_KEYS.affirmationRecords)
    },
    deleteRecord(id: string) {
      deleteItem<AffirmationRecord>(STORAGE_KEYS.affirmationRecords, id)
      this.records = getList<AffirmationRecord>(STORAGE_KEYS.affirmationRecords)
    },
  },
})
