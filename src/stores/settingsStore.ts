import { defineStore } from 'pinia'
import type { AppSettings } from '../types/settings'
import { today } from '../utils/date'
import { getObject, saveObject, STORAGE_KEYS } from '../utils/storage'

export const defaultSettings: AppSettings = {
  planStartDate: today(),
  defaultDailyMinutes: 45,
  firstFocusMinutes: 25,
  secondFocusMinutes: 20,
  currentMainProject: '',
  reminderText: '今天不需要证明自己，今天只需要完成一个小闭环。',
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    settings: getObject<AppSettings>(STORAGE_KEYS.settings, defaultSettings),
  }),
  actions: {
    updateSettings(patch: Partial<AppSettings>) {
      this.settings = { ...this.settings, ...patch }
      saveObject(STORAGE_KEYS.settings, this.settings)
    },
    resetSettings() {
      this.settings = { ...defaultSettings }
      saveObject(STORAGE_KEYS.settings, this.settings)
    },
  },
})
