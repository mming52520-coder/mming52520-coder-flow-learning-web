<script setup lang="ts">
import { computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import EmptyState from '../components/EmptyState.vue'
import { useFlowSessionStore } from '../stores/flowSessionStore'
import { useReviewStore } from '../stores/reviewStore'
import { useTaskStore } from '../stores/taskStore'
import { getWeekEnd, getWeekStart } from '../utils/date'

const reviewStore = useReviewStore()
const flowStore = useFlowSessionStore()
const taskStore = useTaskStore()

const form = reactive({
  weekStart: getWeekStart(new Date()),
  weekEnd: getWeekEnd(new Date()),
  completedResults: '',
  bestDay: '',
  mostAvoidedTask: '',
  strongestEvidence: '',
  affirmationDependenceReview: '',
  nextWeekMainLine: '',
})

const weekSessions = computed(() =>
  flowStore.sessions.filter((session) => session.date >= form.weekStart && session.date <= form.weekEnd && session.completed),
)
const weekMinutes = computed(() => weekSessions.value.reduce((sum, item) => sum + item.totalMinutes, 0))
const weekDoneTasks = computed(() =>
  taskStore.tasks.filter((task) => task.status === 'done' && task.completedDate && task.completedDate >= form.weekStart && task.completedDate <= form.weekEnd),
)

function submit() {
  if (!form.completedResults.trim()) return ElMessage.warning('请填写本周完成了什么。')
  if (!form.nextWeekMainLine.trim()) return ElMessage.warning('请填写下周唯一主线。')
  const now = new Date().toISOString()
  reviewStore.addReview({
    id: uuidv4(),
    ...form,
    createdAt: now,
    updatedAt: now,
  })
  ElMessage.success('周复盘已保存。')
  Object.assign(form, {
    weekStart: getWeekStart(new Date()),
    weekEnd: getWeekEnd(new Date()),
    completedResults: '',
    bestDay: '',
    mostAvoidedTask: '',
    strongestEvidence: '',
    affirmationDependenceReview: '',
    nextWeekMainLine: '',
  })
}

async function remove(id: string) {
  await ElMessageBox.confirm('确认删除这条周复盘吗？', '删除确认', { type: 'warning' })
  reviewStore.deleteReview(id)
  ElMessage.success('周复盘已删除。')
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">周复盘</h1>
        <p class="page-subtitle">复盘事实和主线，减少用情绪判断一周的倾向。</p>
      </div>
    </div>
    <div class="grid grid-3 review-stats">
      <div class="panel"><strong>本周心流训练次数</strong><p>{{ weekSessions.length }}</p></div>
      <div class="panel"><strong>本周专注总分钟数</strong><p>{{ weekMinutes }}</p></div>
      <div class="panel"><strong>本周完成任务数</strong><p>{{ weekDoneTasks.length }}</p></div>
    </div>
    <div class="panel">
      <h2 class="panel-title">新增周复盘</h2>
      <el-form label-position="top">
        <div class="grid grid-2">
          <el-form-item label="周开始"><el-date-picker v-model="form.weekStart" type="date" value-format="YYYY-MM-DD" /></el-form-item>
          <el-form-item label="周结束"><el-date-picker v-model="form.weekEnd" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        </div>
        <el-form-item label="本周完成了什么"><el-input v-model="form.completedResults" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="本周最稳定的一天"><el-input v-model="form.bestDay" /></el-form-item>
        <el-form-item label="本周最容易逃避的任务"><el-input v-model="form.mostAvoidedTask" /></el-form-item>
        <el-form-item label="本周最大的内部证据"><el-input v-model="form.strongestEvidence" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="本周是否过度寻求肯定"><el-input v-model="form.affirmationDependenceReview" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="下周唯一主线"><el-input v-model="form.nextWeekMainLine" /></el-form-item>
        <el-button type="primary" @click="submit">保存复盘</el-button>
      </el-form>
    </div>
    <div class="panel">
      <h2 class="panel-title">历史复盘</h2>
      <div v-for="review in reviewStore.reviews" :key="review.id" class="review-card">
        <div class="review-head">
          <strong>{{ review.weekStart }} 至 {{ review.weekEnd }}</strong>
          <el-button text type="danger" @click="remove(review.id)">删除</el-button>
        </div>
        <p>{{ review.completedResults }}</p>
        <p class="muted">下周唯一主线：{{ review.nextWeekMainLine }}</p>
      </div>
      <EmptyState v-if="!reviewStore.reviews.length" title="还没有周复盘" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.review-card {
  padding: 18px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  margin-bottom: 14px;
  background: rgba(255, 255, 255, 0.72);
}

.review-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.review-stats .panel strong {
  color: var(--app-text-secondary);
  font-size: 13px;
}

.review-stats .panel p {
  margin: 12px 0 0;
  color: var(--app-text-primary);
  font-size: 38px;
  line-height: 1;
  font-weight: 760;
}
</style>
