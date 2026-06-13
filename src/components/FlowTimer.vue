<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{
  firstMinutes: number
  secondMinutes: number
}>()

const stages = [
  { key: 'first', label: '第一轮专注' },
  { key: 'feedback', label: '反馈记录' },
  { key: 'second', label: '第二轮专注' },
  { key: 'evidence', label: '完成证据' },
] as const

const stageIndex = ref(0)
const running = ref(false)
const remainingSeconds = ref(props.firstMinutes * 60)
let timer: number | undefined

const currentStage = computed(() => stages[stageIndex.value])
const displayTime = computed(() => {
  const minutes = Math.floor(remainingSeconds.value / 60)
  const seconds = remainingSeconds.value % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

function stageSeconds(index = stageIndex.value) {
  if (index === 0) return props.firstMinutes * 60
  if (index === 2) return props.secondMinutes * 60
  return 5 * 60
}

function goNextStage() {
  stageIndex.value = Math.min(stageIndex.value + 1, stages.length - 1)
  remainingSeconds.value = stageSeconds()
  running.value = false
  window.clearInterval(timer)
}

function start() {
  if (running.value) return
  running.value = true
  timer = window.setInterval(() => {
    if (remainingSeconds.value <= 1) {
      goNextStage()
      return
    }
    remainingSeconds.value -= 1
  }, 1000)
}

function pause() {
  running.value = false
  window.clearInterval(timer)
}

function reset() {
  pause()
  stageIndex.value = 0
  remainingSeconds.value = props.firstMinutes * 60
}

watch(
  () => [props.firstMinutes, props.secondMinutes],
  () => reset(),
)

onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <div class="timer panel">
    <div class="timer-dial">
      <div class="timer-stage">{{ currentStage.label }}</div>
      <div class="timer-time">{{ displayTime }}</div>
    </div>
    <el-steps :active="stageIndex" finish-status="success" align-center>
      <el-step v-for="stage in stages" :key="stage.key" :title="stage.label" />
    </el-steps>
    <div class="timer-actions">
      <el-button type="primary" @click="start">开始</el-button>
      <el-button @click="pause">暂停</el-button>
      <el-button @click="reset">重置</el-button>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.timer {
  text-align: center;
}

.timer-dial {
  display: flex;
  width: min(330px, 100%);
  aspect-ratio: 1;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  margin: 0 auto 24px;
  background:
    linear-gradient(#fff, #fff) padding-box,
    linear-gradient(150deg, rgba(0, 113, 227, 0.42), rgba(52, 199, 89, 0.2)) border-box;
  border: 1px solid transparent;
  border-radius: 50%;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.08);
}

.timer-stage {
  color: var(--app-text-secondary);
  font-weight: 650;
}

.timer-time {
  margin: 14px 0 0;
  color: var(--app-text-primary);
  font-size: clamp(50px, 9vw, 78px);
  line-height: 1;
  font-weight: 780;
  font-variant-numeric: tabular-nums;
}

.timer-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
  flex-wrap: wrap;
}

:deep(.el-step__title) {
  color: var(--app-text-tertiary);
  font-size: 12px;
}

@media (max-width: 768px) {
  .timer-dial {
    width: min(260px, 100%);
  }

  :deep(.el-step__title) {
    display: none;
  }

  .timer-actions .el-button {
    flex: 1;
  }
}
</style>
