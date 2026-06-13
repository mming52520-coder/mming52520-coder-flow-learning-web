import { defineStore } from 'pinia'
import type { FlowSession } from '../types/flow'
import { today } from '../utils/date'
import { addItem, deleteItem, getList, saveList, STORAGE_KEYS, updateItem } from '../utils/storage'

export const useFlowSessionStore = defineStore('flowSession', {
  state: () => ({
    sessions: getList<FlowSession>(STORAGE_KEYS.flowSessions),
  }),
  getters: {
    getTodaySession: (state) => state.sessions.find((session) => session.date === today()),
    completedSessions: (state) => state.sessions.filter((session) => session.completed),
    totalFocusMinutes: (state) =>
      state.sessions.reduce((sum, session) => sum + (session.completed ? session.totalMinutes : 0), 0),
  },
  actions: {
    addSession(session: FlowSession) {
      this.sessions = [session, ...this.sessions.filter((item) => item.date !== session.date)]
      saveList(STORAGE_KEYS.flowSessions, this.sessions)
    },
    updateSession(id: string, patch: Partial<FlowSession>) {
      updateItem<FlowSession>(STORAGE_KEYS.flowSessions, id, patch)
      this.sessions = getList<FlowSession>(STORAGE_KEYS.flowSessions)
    },
    deleteSession(id: string) {
      deleteItem<FlowSession>(STORAGE_KEYS.flowSessions, id)
      this.sessions = getList<FlowSession>(STORAGE_KEYS.flowSessions)
    },
    importSession(session: FlowSession) {
      addItem(STORAGE_KEYS.flowSessions, session)
      this.sessions = getList<FlowSession>(STORAGE_KEYS.flowSessions)
    },
  },
})
