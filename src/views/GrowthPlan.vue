<script setup lang="ts">
import { computed } from 'vue'
import { useSettingsStore } from '../stores/settingsStore'
import { calculateGrowthPlanDay, getGrowthStage } from '../utils/statistics'

const settingsStore = useSettingsStore()

const stages = [
  { range: '第1-14天', name: '恢复自我信任', goal: '每天完成一个可见的小闭环，重建“我能完成”的证据。', start: 1, end: 14 },
  { range: '第15-30天', name: '训练心流', goal: '稳定目标、专注、反馈、输出的流程。', start: 15, end: 30 },
  { range: '第31-60天', name: '形成能力项目', goal: '把学习沉淀到一个主线项目中。', start: 31, end: 60 },
  { range: '第61-90天', name: '建立长期系统', goal: '形成可复用的学习节奏、复盘和证据系统。', start: 61, end: 90 },
]

const day = computed(() => calculateGrowthPlanDay(settingsStore.settings.planStartDate))
const stageName = computed(() => getGrowthStage(day.value))
const stage = computed(() => stages.find((item) => item.name === stageName.value) || stages[0])
const totalRate = computed(() => Math.round((day.value / 90) * 100))
const stageRate = computed(() =>
  Math.min(Math.max(Math.round(((day.value - stage.value.start + 1) / (stage.value.end - stage.value.start + 1)) * 100), 0), 100),
)
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">90天建设计划</h1>
        <p class="page-subtitle">从一个小闭环开始，逐步建设长期能力系统。</p>
      </div>
    </div>
    <div class="grid grid-2">
      <div class="panel progress-panel">
        <h2 class="panel-title">当前进度</h2>
        <div class="day-number">第 {{ day }} 天</div>
        <p>当前阶段：{{ stage.name }}</p>
        <p class="muted">{{ stage.goal }}</p>
        <div class="progress-line">
          <span>阶段完成率</span>
          <el-progress :percentage="stageRate" />
        </div>
        <div class="progress-line">
          <span>总体完成率</span>
          <el-progress :percentage="totalRate" color="var(--app-blue)" />
        </div>
      </div>
      <div class="panel">
        <h2 class="panel-title">四阶段说明</h2>
        <div v-for="item in stages" :key="item.name" class="stage-row" :class="{ active: item.name === stage.name }">
          <strong>{{ item.range }}：{{ item.name }}</strong>
          <p>{{ item.goal }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.progress-line {
  margin-top: 18px;
}

.progress-panel {
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.68)),
    radial-gradient(circle at 85% 20%, rgba(52, 199, 89, 0.14), transparent 34%);
}

.day-number {
  margin-bottom: 10px;
  color: var(--app-text-primary);
  font-size: clamp(44px, 7vw, 72px);
  line-height: 1;
  font-weight: 780;
}

.progress-line span {
  display: block;
  margin-bottom: 8px;
  color: var(--app-text-secondary);
}

.stage-row {
  padding: 16px;
  border-radius: var(--app-radius-md);
  border: 1px solid var(--app-border);
  margin-bottom: 12px;
  background: rgba(255, 255, 255, 0.62);
}

.stage-row.active {
  border-color: rgba(0, 113, 227, 0.22);
  background: var(--app-blue-soft);
}

p {
  line-height: 1.6;
}
</style>
