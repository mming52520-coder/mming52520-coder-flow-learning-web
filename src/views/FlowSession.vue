<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import FlowTimer from '../components/FlowTimer.vue'
import { useEvidenceStore } from '../stores/evidenceStore'
import { useFlowSessionStore } from '../stores/flowSessionStore'
import { useSettingsStore } from '../stores/settingsStore'
import type { FlowSession } from '../types/flow'
import { today } from '../utils/date'
import { debounce } from '../utils/debounce'
import { getObject, removeItem as removeStorageItem, saveObject, STORAGE_KEYS } from '../utils/storage'
import { containsSelfAttack, isGoalTooVague } from '../utils/validators'

interface FlowSessionDraft {
  date: string
  goal: string
  difficulty: FlowSession['difficulty']
  anxietyLevel: number
  focusLevel: number
  escapeLevel: number
  completedContent: string
  blockedContent: string
  solvedContent: string
  outputContent: string
  evidence: string
  updatedAt: string
}

const router = useRouter()
const flowStore = useFlowSessionStore()
const evidenceStore = useEvidenceStore()
const settingsStore = useSettingsStore()
const draftSavingEnabled = ref(true)

const existing = flowStore.getTodaySession
const emptyDraft: FlowSessionDraft = {
  date: today(),
  goal: '',
  difficulty: 'suitable',
  anxietyLevel: 3,
  focusLevel: 5,
  escapeLevel: 3,
  completedContent: '',
  blockedContent: '',
  solvedContent: '',
  outputContent: '',
  evidence: '',
  updatedAt: '',
}

const form = reactive<FlowSessionDraft>({
  ...emptyDraft,
  goal: existing?.goal || '',
  difficulty: existing?.difficulty || 'suitable',
  anxietyLevel: existing?.anxietyLevel || 3,
  focusLevel: existing?.focusLevel || 5,
  escapeLevel: existing?.escapeLevel || 3,
  completedContent: existing?.completedContent || '',
  blockedContent: existing?.blockedContent || '',
  solvedContent: existing?.solvedContent || '',
  outputContent: existing?.outputContent || '',
  evidence: existing?.evidence || '',
  updatedAt: existing?.updatedAt || '',
})

const saveDraft = debounce(() => {
  if (!draftSavingEnabled.value || existing?.completed) return
  saveObject(STORAGE_KEYS.flowSessionDraft, { ...form, date: today(), updatedAt: new Date().toISOString() })
}, 600)

function hasDraftContent(draft: FlowSessionDraft) {
  return [
    draft.goal,
    draft.completedContent,
    draft.blockedContent,
    draft.solvedContent,
    draft.outputContent,
    draft.evidence,
  ].some((value) => value.trim())
}

function applyDraft(draft: FlowSessionDraft) {
  Object.assign(form, {
    goal: draft.goal,
    difficulty: draft.difficulty,
    anxietyLevel: draft.anxietyLevel,
    focusLevel: draft.focusLevel,
    escapeLevel: draft.escapeLevel,
    completedContent: draft.completedContent,
    blockedContent: draft.blockedContent,
    solvedContent: draft.solvedContent,
    outputContent: draft.outputContent,
    evidence: draft.evidence,
    updatedAt: draft.updatedAt,
  })
}

async function useLatestNextAction() {
  const nextAction = evidenceStore.latestNextSmallAction
  if (!nextAction) {
    ElMessage.info('暂无可用的昨日最小行动。')
    return
  }

  if (form.goal.trim()) {
    try {
      await ElMessageBox.confirm('当前已填写今日目标，是否覆盖？', '覆盖确认', { type: 'warning' })
    } catch {
      return
    }
  }

  form.goal = nextAction
  ElMessage.success('已填入最近一条最小行动。')
}

function submit() {
  if (!form.goal.trim()) return ElMessage.warning('请填写今日唯一目标。')
  if (isGoalTooVague(form.goal)) return ElMessage.warning('请把目标改成一个可以在今天完成的小闭环。')
  if ([form.completedContent, form.blockedContent, form.solvedContent, form.outputContent, form.evidence].some(containsSelfAttack)) {
    return ElMessage.warning('请描述方法问题，不要评价人格。')
  }

  const now = new Date().toISOString()
  const session: FlowSession = {
    id: existing?.id || uuidv4(),
    date: today(),
    goal: form.goal,
    difficulty: form.difficulty as FlowSession['difficulty'],
    anxietyLevel: form.anxietyLevel,
    focusLevel: form.focusLevel,
    escapeLevel: form.escapeLevel,
    firstFocusMinutes: settingsStore.settings.firstFocusMinutes,
    secondFocusMinutes: settingsStore.settings.secondFocusMinutes,
    totalMinutes: settingsStore.settings.firstFocusMinutes + settingsStore.settings.secondFocusMinutes,
    completedContent: form.completedContent,
    blockedContent: form.blockedContent,
    solvedContent: form.solvedContent,
    outputContent: form.outputContent,
    evidence: form.evidence,
    completed: true,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }

  flowStore.addSession(session)
  const evidencePayload = {
    id: uuidv4(),
    date: today(),
    completedFact: form.completedContent || form.goal,
    resistanceOvercome: form.blockedContent || '完成了今日闭环，没有临时更换主线。',
    learnedPoint: form.solvedContent || form.outputContent,
    methodProblem: form.blockedContent,
    nextSmallAction: form.evidence || '明天继续完成一个小闭环。',
    createdAt: now,
    updatedAt: now,
  }
  if (evidenceStore.todayEvidence) {
    evidenceStore.updateEvidence(evidenceStore.todayEvidence.id, {
      ...evidencePayload,
      id: evidenceStore.todayEvidence.id,
      createdAt: evidenceStore.todayEvidence.createdAt,
      updatedAt: now,
    })
  } else {
    evidenceStore.addEvidence(evidencePayload)
  }
  draftSavingEnabled.value = false
  saveDraft.cancel()
  removeStorageItem(STORAGE_KEYS.flowSessionDraft)
  ElMessage.success('今日小闭环已完成。')
  router.push('/')
}

watch(form, saveDraft, { deep: true })

onMounted(async () => {
  if (existing?.completed) return
  const draft = getObject<FlowSessionDraft>(STORAGE_KEYS.flowSessionDraft, emptyDraft)
  if (draft.date !== today() || !hasDraftContent(draft)) return

  try {
    await ElMessageBox.confirm('检测到未完成的心流训练草稿，是否恢复？', '恢复草稿', {
      confirmButtonText: '恢复',
      cancelButtonText: '放弃',
      type: 'info',
    })
    applyDraft(draft)
  } catch {
    removeStorageItem(STORAGE_KEYS.flowSessionDraft)
  }
})

onBeforeUnmount(() => {
  saveDraft.cancel()
})
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">今日心流训练</h1>
        <p class="page-subtitle">从一个可完成的小闭环开始。</p>
      </div>
    </div>

    <div class="panel goal-panel">
      <h2 class="panel-title">今日唯一目标</h2>
      <div class="goal-input-row">
        <el-input v-model="form.goal" placeholder="写下今天可以完成的一个小闭环" />
        <el-button plain @click="useLatestNextAction">使用昨日最小行动</el-button>
      </div>
    </div>

    <FlowTimer :first-minutes="settingsStore.settings.firstFocusMinutes" :second-minutes="settingsStore.settings.secondFocusMinutes" />

    <div class="panel">
      <h2 class="panel-title">训练记录</h2>
      <el-form label-position="top">
        <el-form-item label="任务难度">
          <el-radio-group v-model="form.difficulty">
            <el-radio-button label="too_easy">太简单</el-radio-button>
            <el-radio-button label="suitable">合适</el-radio-button>
            <el-radio-button label="too_hard">太难</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <div class="grid grid-3">
          <el-form-item label="焦虑程度"><el-slider v-model="form.anxietyLevel" :min="0" :max="10" show-input /></el-form-item>
          <el-form-item label="注意力程度"><el-slider v-model="form.focusLevel" :min="0" :max="10" show-input /></el-form-item>
          <el-form-item label="想逃避程度"><el-slider v-model="form.escapeLevel" :min="0" :max="10" show-input /></el-form-item>
        </div>
        <el-form-item label="我完成了什么"><el-input v-model="form.completedContent" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="我卡住了什么"><el-input v-model="form.blockedContent" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="我解决了什么"><el-input v-model="form.solvedContent" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="今日输出"><el-input v-model="form.outputContent" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="今日内部证据"><el-input v-model="form.evidence" type="textarea" :rows="3" /></el-form-item>
        <el-button type="primary" size="large" class="finish-button" @click="submit">完成今日小闭环</el-button>
      </el-form>
    </div>
  </div>
</template>

<style scoped lang="scss">
.goal-input-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  width: 100%;
}

.goal-panel {
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.68)),
    radial-gradient(circle at 88% 0%, rgba(0, 113, 227, 0.1), transparent 34%);
}

.goal-panel :deep(.el-input__wrapper) {
  min-height: 52px;
  font-size: 16px;
}

.finish-button {
  min-width: 220px;
}

@media (max-width: 768px) {
  .goal-input-row {
    grid-template-columns: 1fr;
  }
}
</style>
