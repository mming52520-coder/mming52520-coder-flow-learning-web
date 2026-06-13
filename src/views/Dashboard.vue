<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import EmptyState from '../components/EmptyState.vue'
import EvidenceCard from '../components/EvidenceCard.vue'
import StatCard from '../components/StatCard.vue'
import TrendChart from '../components/TrendChart.vue'
import { useEvidenceStore } from '../stores/evidenceStore'
import { useFlowSessionStore } from '../stores/flowSessionStore'
import {
  calculateLast7DaysCompletion,
  calculateLast7DaysMoodTrend,
  calculateStreak,
  calculateTotalMinutes,
} from '../utils/statistics'

const router = useRouter()
const flowStore = useFlowSessionStore()
const evidenceStore = useEvidenceStore()

const todaySession = computed(() => flowStore.getTodaySession)
const todayEvidence = computed(() => evidenceStore.todayEvidence)
const trend = computed(() => calculateLast7DaysCompletion(flowStore.sessions))
const moodTrend = computed(() => calculateLast7DaysMoodTrend(flowStore.sessions))
const streak = computed(() => calculateStreak(flowStore.sessions))
const totalMinutes = computed(() => calculateTotalMinutes(flowStore.sessions))
const reportText = computed(() => {
  if (!todaySession.value) return ''
  return `今日学习报告

今日目标：
${todaySession.value.goal || '未记录'}

今日完成：
${todaySession.value.completedContent || '未记录'}

今日卡点：
${todaySession.value.blockedContent || '未记录'}

今日解决：
${todaySession.value.solvedContent || '未记录'}

今日输出：
${todaySession.value.outputContent || '未记录'}

今日内部证据：
${todaySession.value.evidence || '未记录'}

明日最小行动：
${todayEvidence.value?.nextSmallAction || '未记录'}`
})

async function copyReport() {
  if (!reportText.value) return
  try {
    await navigator.clipboard.writeText(reportText.value)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = reportText.value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
  ElMessage.success('今日学习报告已复制。')
}
</script>

<template>
  <div class="page">
    <section class="dashboard-hero">
      <div>
        <h1 class="page-title">今天只完成一个小闭环</h1>
        <p class="page-subtitle">用内部证据建设稳定的自我信任。</p>
      </div>
      <div class="today-card">
        <span class="today-label">今日状态</span>
        <strong>{{ todaySession?.completed ? '已完成心流训练' : '等待开始' }}</strong>
        <p>{{ todaySession?.goal || '还未设置今日唯一目标。' }}</p>
        <el-button v-if="!todaySession?.completed" type="primary" size="large" @click="router.push('/flow-session')">
          开始今日心流训练
        </el-button>
      </div>
    </section>

    <div class="grid grid-4">
      <StatCard label="今日心流训练" :value="todaySession?.completed ? '已完成' : '未完成'" />
      <StatCard label="连续完成天数" :value="streak" />
      <StatCard label="累计心流次数" :value="flowStore.completedSessions.length" />
      <StatCard label="累计专注分钟数" :value="totalMinutes" />
    </div>
    <div class="grid grid-2">
      <StatCard label="内部证据总数" :value="evidenceStore.evidences.length" hint="只统计本地记录" />
      <div class="panel chart-panel">
        <h2 class="panel-title">最近7天完成趋势</h2>
        <TrendChart :data="trend" />
      </div>
    </div>

    <div class="panel chart-panel">
      <h2 class="panel-title">最近7天心理状态趋势</h2>
      <TrendChart type="mood" :data="moodTrend" />
    </div>

    <div class="panel notes-panel">
      <div class="report-head">
        <h2 class="panel-title">今日学习报告</h2>
        <el-button v-if="reportText" type="primary" plain @click="copyReport">复制报告</el-button>
      </div>
      <pre v-if="reportText" class="report-content">{{ reportText }}</pre>
      <EmptyState v-else title="今日暂无学习报告" description="完成今日心流训练后，这里会自动生成报告。" />
    </div>

    <div class="panel">
      <h2 class="panel-title">最近3条内部证据</h2>
      <div class="grid">
        <EvidenceCard v-for="item in evidenceStore.latestEvidences" :key="item.id" :evidence="item" readonly />
        <EmptyState v-if="!evidenceStore.latestEvidences.length" title="暂无证据" description="先完成一次今日心流训练。" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.report-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;

  .panel-title {
    margin-bottom: 0;
  }
}

.dashboard-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 24px;
  align-items: stretch;
  padding: clamp(28px, 5vw, 54px);
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.64)),
    radial-gradient(circle at 80% 20%, rgba(0, 113, 227, 0.1), transparent 34%);
  border: 1px solid var(--app-border);
  border-radius: 34px;
  box-shadow: var(--app-shadow-soft);
  backdrop-filter: blur(20px);
}

.dashboard-hero .page-title {
  max-width: 760px;
  font-size: clamp(36px, 5vw, 58px);
}

.today-card {
  padding: 24px;
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  box-shadow: var(--app-shadow-card);
}

.today-label {
  display: inline-flex;
  margin-bottom: 14px;
  padding: 6px 12px;
  color: var(--app-blue);
  font-size: 12px;
  font-weight: 700;
  background: var(--app-blue-soft);
  border-radius: 999px;
}

.today-card strong {
  display: block;
  font-size: 22px;
  color: var(--app-text-primary);
}

.today-card p {
  color: var(--app-text-secondary);
  line-height: 1.65;
}

.chart-panel {
  min-width: 0;
}

.notes-panel {
  background: rgba(255, 255, 255, 0.9);
}

.report-content {
  margin: 0;
  padding: 16px;
  color: var(--app-text-primary);
  white-space: pre-wrap;
  line-height: 1.7;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  font-family: inherit;
}

@media (max-width: 768px) {
  .dashboard-hero {
    grid-template-columns: 1fr;
    padding: 24px;
    border-radius: var(--app-radius-lg);
  }

  .report-head {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
