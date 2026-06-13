<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import EmptyState from '../components/EmptyState.vue'
import { useAffirmationStore } from '../stores/affirmationStore'
import type { AffirmationRecord } from '../types/affirmation'
import { today } from '../utils/date'
import { containsSelfAttack } from '../utils/validators'

const store = useAffirmationStore()
const form = reactive({
  targetPerson: '',
  wantedAffirmation: '',
  insecuritySource: '',
  completedFacts: '',
  realNeed: 'advice' as AffirmationRecord['realNeed'],
  transformedQuestion: '',
})
const remaining = ref(20 * 60)
const running = ref(false)
let timer: number | undefined

const displayTime = computed(() => `${String(Math.floor(remaining.value / 60)).padStart(2, '0')}:${String(remaining.value % 60).padStart(2, '0')}`)

function start() {
  if (running.value) return
  running.value = true
  timer = window.setInterval(() => {
    if (remaining.value > 0) remaining.value -= 1
    else pause()
  }, 1000)
}

function pause() {
  running.value = false
  window.clearInterval(timer)
}

function resetTimer() {
  pause()
  remaining.value = 20 * 60
}

function save(completed = false) {
  if (!form.targetPerson.trim()) return ElMessage.warning('请填写想向谁寻求肯定。')
  if (!form.transformedQuestion.trim()) return ElMessage.warning('请填写转换后的有效问题。')
  if (Object.values(form).some((value) => containsSelfAttack(String(value)))) {
    return ElMessage.warning('请描述方法问题，不要评价人格。')
  }
  const now = new Date().toISOString()
  store.addRecord({
    id: uuidv4(),
    date: today(),
    ...form,
    delayedMinutes: Math.round((20 * 60 - remaining.value) / 60),
    completed,
    createdAt: now,
    updatedAt: now,
  })
  ElMessage.success('肯定冲动记录已保存。')
  Object.assign(form, { targetPerson: '', wantedAffirmation: '', insecuritySource: '', completedFacts: '', realNeed: 'advice', transformedQuestion: '' })
  resetTimer()
}

onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">肯定冲动控制</h1>
        <p class="page-subtitle">把求肯定，转化为求信息。</p>
      </div>
    </div>
    <div class="grid grid-2">
      <div class="panel delay-panel">
        <h2 class="panel-title">20分钟延迟</h2>
        <div class="delay-time">{{ displayTime }}</div>
        <el-button type="primary" @click="start">开始延迟</el-button>
        <el-button @click="pause">暂停</el-button>
        <el-button @click="resetTimer">重置</el-button>
        <el-button type="success" @click="save(true)">完成记录</el-button>
      </div>
      <div class="panel example-panel">
        <h2 class="panel-title">转换示例</h2>
        <div class="example-grid">
          <div>
            <span>原始冲动</span>
            <p>你觉得我是不是很厉害？</p>
          </div>
          <div>
            <span>转换后</span>
            <p>请你帮我指出这个方案里最需要优化的3个地方。</p>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <h2 class="panel-title">记录一次冲动</h2>
      <el-form label-position="top">
        <el-form-item label="我现在想向谁寻求肯定"><el-input v-model="form.targetPerson" /></el-form-item>
        <el-form-item label="我希望他肯定我什么"><el-input v-model="form.wantedAffirmation" /></el-form-item>
        <el-form-item label="我现在的不安全感来源"><el-input v-model="form.insecuritySource" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="我已经完成的事实"><el-input v-model="form.completedFacts" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="我真正需要的是">
          <el-radio-group v-model="form.realNeed">
            <el-radio-button label="affirmation">肯定</el-radio-button>
            <el-radio-button label="advice">建议</el-radio-button>
            <el-radio-button label="information">信息</el-radio-button>
            <el-radio-button label="resource">资源</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="转换后的有效问题"><el-input v-model="form.transformedQuestion" type="textarea" :rows="3" /></el-form-item>
        <el-button type="primary" @click="save(false)">保存记录</el-button>
      </el-form>
    </div>

    <div class="panel">
      <h2 class="panel-title">最近记录</h2>
      <el-timeline>
        <el-timeline-item v-for="record in store.latestRecords" :key="record.id" :timestamp="record.date">
          {{ record.transformedQuestion || record.wantedAffirmation }}
        </el-timeline-item>
      </el-timeline>
      <EmptyState v-if="!store.latestRecords.length" title="还没有肯定冲动记录" description="记录一次冲动后，这里会显示转换后的有效问题。" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.delay-time {
  margin-bottom: 18px;
  color: var(--app-text-primary);
  font-size: clamp(52px, 8vw, 76px);
  line-height: 1;
  font-weight: 760;
  font-variant-numeric: tabular-nums;
}

.delay-panel {
  text-align: center;
}

.example-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.example-grid > div {
  padding: 18px;
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
}

.example-grid span {
  color: var(--app-text-tertiary);
  font-size: 12px;
  font-weight: 700;
}

.example-grid p {
  color: var(--app-text-primary);
  line-height: 1.7;
}

@media (max-width: 768px) {
  .example-grid {
    grid-template-columns: 1fr;
  }
}
</style>
