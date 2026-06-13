import type { AffirmationRecord } from '../types/affirmation'
import type { Evidence } from '../types/evidence'
import type { FlowSession } from '../types/flow'
import type { WeeklyReview } from '../types/review'
import type { AppSettings } from '../types/settings'
import type { LearningTask } from '../types/task'

export const STORAGE_KEYS = {
  flowSessions: 'flow_learning_flow_sessions',
  evidences: 'flow_learning_evidences',
  tasks: 'flow_learning_tasks',
  affirmationRecords: 'flow_learning_affirmation_records',
  weeklyReviews: 'flow_learning_weekly_reviews',
  settings: 'flow_learning_settings',
  flowSessionDraft: 'FLOW_SESSION_DRAFT',
} as const

export interface AppStorageSnapshot {
  flowSessions: FlowSession[]
  evidences: Evidence[]
  tasks: LearningTask[]
  affirmationRecords: AffirmationRecord[]
  weeklyReviews: WeeklyReview[]
  settings: Partial<AppSettings>
}

const snapshotKeys: Array<keyof AppStorageSnapshot> = [
  'flowSessions',
  'evidences',
  'tasks',
  'affirmationRecords',
  'weeklyReviews',
  'settings',
]

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch (error) {
    console.warn(`读取本地数据失败: ${key}`, error)
    return null
  }
}

function writeRaw(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch (error) {
    console.warn(`保存本地数据失败: ${key}`, error)
  }
}

function removeRaw(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.warn(`删除本地数据失败: ${key}`, error)
  }
}

function hasOwnRecordKey(value: unknown, key: string): boolean {
  return typeof value === 'object' && value !== null && Object.prototype.hasOwnProperty.call(value, key)
}

export function getList<T>(key: string): T[] {
  const raw = readRaw(key)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.warn(`解析本地列表失败: ${key}`, error)
    return []
  }
}

export function saveList<T>(key: string, list: T[]): void {
  writeRaw(key, JSON.stringify(list))
}

export function addItem<T extends { id: string }>(key: string, item: T): void {
  saveList(key, [item, ...getList<T>(key)])
}

export function updateItem<T extends { id: string }>(key: string, id: string, patch: Partial<T>): void {
  const nextList = getList<T>(key).map((item) => (item.id === id ? { ...item, ...patch } : item))
  saveList(key, nextList)
}

export function deleteItem<T extends { id: string }>(key: string, id: string): void {
  saveList(
    key,
    getList<T>(key).filter((item) => item.id !== id),
  )
}

export function getObject<T>(key: string, defaultValue: T): T {
  const raw = readRaw(key)
  if (!raw) return defaultValue
  try {
    return { ...defaultValue, ...JSON.parse(raw) }
  } catch (error) {
    console.warn(`解析本地对象失败: ${key}`, error)
    return defaultValue
  }
}

export function saveObject<T>(key: string, value: T): void {
  writeRaw(key, JSON.stringify(value))
}

export function removeItem(key: string): void {
  removeRaw(key)
}

export function getAppStorageSnapshot(): AppStorageSnapshot {
  return {
    flowSessions: getList(STORAGE_KEYS.flowSessions),
    evidences: getList(STORAGE_KEYS.evidences),
    tasks: getList(STORAGE_KEYS.tasks),
    affirmationRecords: getList(STORAGE_KEYS.affirmationRecords),
    weeklyReviews: getList(STORAGE_KEYS.weeklyReviews),
    settings: getObject<Partial<AppSettings>>(STORAGE_KEYS.settings, {}),
  }
}

export function isAppStorageSnapshot(value: unknown): value is AppStorageSnapshot {
  if (typeof value !== 'object' || value === null) return false
  if (!snapshotKeys.every((key) => hasOwnRecordKey(value, key))) return false

  const snapshot = value as AppStorageSnapshot
  return (
    Array.isArray(snapshot.flowSessions) &&
    Array.isArray(snapshot.evidences) &&
    Array.isArray(snapshot.tasks) &&
    Array.isArray(snapshot.affirmationRecords) &&
    Array.isArray(snapshot.weeklyReviews) &&
    typeof snapshot.settings === 'object' &&
    snapshot.settings !== null
  )
}

export function saveAppStorageSnapshot(snapshot: AppStorageSnapshot): void {
  saveList(STORAGE_KEYS.flowSessions, snapshot.flowSessions)
  saveList(STORAGE_KEYS.evidences, snapshot.evidences)
  saveList(STORAGE_KEYS.tasks, snapshot.tasks)
  saveList(STORAGE_KEYS.affirmationRecords, snapshot.affirmationRecords)
  saveList(STORAGE_KEYS.weeklyReviews, snapshot.weeklyReviews)
  saveObject(STORAGE_KEYS.settings, snapshot.settings)
  removeRaw(STORAGE_KEYS.flowSessionDraft)
}

export function clearAppStorage(): void {
  Object.values(STORAGE_KEYS).forEach((key) => removeRaw(key))
}
