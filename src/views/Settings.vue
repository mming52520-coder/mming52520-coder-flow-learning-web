<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAffirmationStore } from '../stores/affirmationStore'
import { useEvidenceStore } from '../stores/evidenceStore'
import { useFlowSessionStore } from '../stores/flowSessionStore'
import { useReviewStore } from '../stores/reviewStore'
import { defaultSettings, useSettingsStore } from '../stores/settingsStore'
import { useTaskStore } from '../stores/taskStore'
import {
  clearAppStorage,
  getAppStorageSnapshot,
  isAppStorageSnapshot,
  saveAppStorageSnapshot,
} from '../utils/storage'

const settingsStore = useSettingsStore()
const flowStore = useFlowSessionStore()
const evidenceStore = useEvidenceStore()
const taskStore = useTaskStore()
const affirmationStore = useAffirmationStore()
const reviewStore = useReviewStore()
const form = reactive({ ...settingsStore.settings })
const fileInputRef = ref<HTMLInputElement>()

function save() {
  settingsStore.updateSettings(form)
  ElMessage.success('设置已保存。')
}

function resetSettings() {
  settingsStore.resetSettings()
  Object.assign(form, settingsStore.settings)
  ElMessage.success('已恢复默认设置。')
}

function exportData() {
  const data = {
    ...getAppStorageSnapshot(),
    settings: settingsStore.settings,
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `flow-learning-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function syncStoresFromSnapshot(snapshot: ReturnType<typeof getAppStorageSnapshot>) {
  flowStore.sessions = snapshot.flowSessions
  evidenceStore.evidences = snapshot.evidences
  taskStore.tasks = snapshot.tasks
  affirmationStore.records = snapshot.affirmationRecords
  reviewStore.reviews = snapshot.weeklyReviews
  settingsStore.settings = { ...defaultSettings, ...snapshot.settings }
  Object.assign(form, settingsStore.settings)
}

function openImportFile() {
  fileInputRef.value?.click()
}

async function importData(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  try {
    const raw = await file.text()
    const parsed = JSON.parse(raw)
    if (!isAppStorageSnapshot(parsed)) {
      ElMessage.warning('数据格式不正确，请选择由本系统导出的 JSON 文件。')
      return
    }

    try {
      await ElMessageBox.confirm('导入数据会覆盖当前本地数据，是否继续？', '导入确认', { type: 'warning' })
      await ElMessageBox.confirm('请再次确认：导入后当前本地数据将被覆盖。', '二次确认', { type: 'warning' })
    } catch {
      return
    }
    saveAppStorageSnapshot(parsed)
    syncStoresFromSnapshot(parsed)
    ElMessage.success('数据导入成功')
  } catch {
    ElMessage.warning('数据格式不正确，请选择由本系统导出的 JSON 文件。')
  }
}

async function clearAll() {
  try {
    await ElMessageBox.confirm('清空后本地记录无法恢复。是否继续？', '第一次确认', { type: 'warning' })
    await ElMessageBox.confirm('请再次确认：要清空全部本地数据吗？', '第二次确认', { type: 'error' })
  } catch {
    return
  }
  clearAppStorage()
  flowStore.sessions = []
  evidenceStore.evidences = []
  taskStore.tasks = []
  affirmationStore.records = []
  reviewStore.reviews = []
  settingsStore.settings = { ...defaultSettings }
  Object.assign(form, settingsStore.settings)
  ElMessage.success('本地数据已清空。')
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">设置中心</h1>
        <p class="page-subtitle">管理训练默认时长、主线项目、提醒文案和本地数据。</p>
      </div>
    </div>
    <div class="panel">
      <h2 class="panel-title">训练设置</h2>
      <el-form label-position="top">
        <div class="grid grid-2">
          <el-form-item label="90天计划开始日期"><el-date-picker v-model="form.planStartDate" type="date" value-format="YYYY-MM-DD" /></el-form-item>
          <el-form-item label="每日默认训练时长"><el-input-number v-model="form.defaultDailyMinutes" :min="1" /></el-form-item>
          <el-form-item label="第一轮专注时长"><el-input-number v-model="form.firstFocusMinutes" :min="1" /></el-form-item>
          <el-form-item label="第二轮专注时长"><el-input-number v-model="form.secondFocusMinutes" :min="1" /></el-form-item>
          <el-form-item label="当前主线项目"><el-input v-model="form.currentMainProject" /></el-form-item>
        </div>
        <el-form-item label="提醒文案"><el-input v-model="form.reminderText" type="textarea" :rows="2" /></el-form-item>
        <el-button type="primary" @click="save">保存设置</el-button>
        <el-button @click="resetSettings">恢复默认</el-button>
      </el-form>
    </div>
    <div class="panel settings-actions">
      <h2 class="panel-title">数据管理</h2>
      <el-button type="primary" plain @click="exportData">导出全部数据为 JSON</el-button>
      <el-button type="primary" plain @click="openImportFile">导入数据</el-button>
      <el-button type="danger" plain @click="clearAll">清空全部本地数据</el-button>
      <input ref="fileInputRef" class="hidden-file-input" type="file" accept="application/json,.json" @change="importData" />
    </div>
    <div class="panel system-info">
      <h2 class="panel-title">系统信息</h2>
      <div class="setting-row">
        <span>当前版本</span>
        <strong>v0.2.0</strong>
      </div>
      <div class="setting-row">
        <span>数据存储</span>
        <strong>localStorage</strong>
      </div>
      <div class="setting-row">
        <span>后端状态</span>
        <strong>未接入</strong>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hidden-file-input {
  display: none;
}

.settings-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.settings-actions .panel-title {
  flex-basis: 100%;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--app-border);
}

.setting-row:last-child {
  border-bottom: 0;
}

.setting-row span {
  color: var(--app-text-secondary);
}

.setting-row strong {
  color: var(--app-text-primary);
}

@media (max-width: 768px) {
  .settings-actions {
    display: block;
  }
}
</style>
