<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import EmptyState from '../components/EmptyState.vue'
import TaskForm from '../components/TaskForm.vue'
import { useTaskStore } from '../stores/taskStore'
import type { LearningTask } from '../types/task'
import { containsSelfAttack, isGoalTooVague } from '../utils/validators'

const store = useTaskStore()
const dialogVisible = ref(false)
const editingId = ref('')
const draft = reactive<Partial<LearningTask>>({})

const columns: Array<{ status: LearningTask['status']; label: string }> = [
  { status: 'todo', label: '未开始' },
  { status: 'doing', label: '进行中' },
  { status: 'done', label: '已完成' },
  { status: 'paused', label: '已暂停' },
  { status: 'abandoned', label: '已放弃' },
]

function openCreate() {
  editingId.value = ''
  Object.keys(draft).forEach((key) => {
    delete draft[key as keyof LearningTask]
  })
  dialogVisible.value = true
}

function openEdit(task: LearningTask) {
  editingId.value = task.id
  Object.assign(draft, task)
  dialogVisible.value = true
}

function saveTask(value: Partial<LearningTask>) {
  if (!value.title?.trim()) return ElMessage.warning('请填写任务标题。')
  if (isGoalTooVague(value.title)) return ElMessage.warning('请把目标改成一个可以在今天完成的小闭环。')
  if ([value.title, value.description, value.mainProject, value.stage].some((item) => containsSelfAttack(String(item || '')))) {
    return ElMessage.warning('请描述方法问题，不要评价人格。')
  }
  const now = new Date().toISOString()
  if (editingId.value) {
    store.updateTask(editingId.value, { ...value, updatedAt: now })
  } else {
    store.addTask({
      id: uuidv4(),
      title: value.title,
      description: value.description || '',
      mainProject: value.mainProject || '',
      stage: value.stage || '',
      status: 'todo',
      priority: value.priority || 'medium',
      plannedDate: value.plannedDate || '',
      outputType: value.outputType || 'note',
      outputLink: value.outputLink,
      createdAt: now,
      updatedAt: now,
    })
  }
  dialogVisible.value = false
  ElMessage.success('任务已保存。')
}

async function remove(id: string) {
  await ElMessageBox.confirm('确认删除这个任务吗？', '删除确认', { type: 'warning' })
  store.deleteTask(id)
  ElMessage.success('任务已删除。')
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">学习任务管理</h1>
        <p class="page-subtitle">把大目标拆成今天可以完成的小闭环任务。</p>
      </div>
      <el-button type="primary" @click="openCreate">新增任务</el-button>
    </div>

    <div class="board">
      <div v-for="column in columns" :key="column.status" class="task-column">
        <h2>{{ column.label }}</h2>
        <div v-for="task in store.tasks.filter((item) => item.status === column.status)" :key="task.id" class="task-card">
          <div class="task-title-row">
            <div class="task-title">{{ task.title }}</div>
            <span class="priority-pill" :class="task.priority">{{ task.priority }}</span>
          </div>
          <div class="task-meta">{{ task.mainProject || '未设置主线' }} · {{ task.plannedDate || '未定日期' }}</div>
          <p>{{ task.description }}</p>
          <el-select
            :model-value="task.status"
            size="small"
            @change="(value: LearningTask['status']) => store.changeTaskStatus(task.id, value)"
          >
            <el-option v-for="item in columns" :key="item.status" :label="item.label" :value="item.status" />
          </el-select>
          <div class="card-actions">
            <el-button size="small" text @click="openEdit(task)">编辑</el-button>
            <el-button size="small" text type="danger" @click="remove(task.id)">删除</el-button>
          </div>
        </div>
        <EmptyState v-if="!store.tasks.some((item) => item.status === column.status)" title="暂无任务" />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑任务' : '新增任务'" width="680px">
      <TaskForm :model-value="draft" @submit="saveTask" />
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.board {
  display: grid;
  grid-template-columns: repeat(5, minmax(220px, 1fr));
  gap: 18px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.task-column {
  min-height: 360px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
}

h2 {
  margin: 0 0 12px;
  color: var(--app-text-primary);
  font-size: 16px;
}

.task-card {
  margin-bottom: 14px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.04);
}

.task-title-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  justify-content: space-between;
}

.task-title {
  color: var(--app-text-primary);
  font-weight: 700;
}

.priority-pill {
  flex: none;
  padding: 4px 9px;
  color: var(--app-text-secondary);
  font-size: 11px;
  font-weight: 700;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 999px;
}

.priority-pill.high {
  color: var(--app-orange);
  background: rgba(255, 159, 10, 0.12);
}

.priority-pill.medium {
  color: var(--app-blue);
  background: var(--app-blue-soft);
}

.priority-pill.low {
  color: var(--app-green);
  background: rgba(52, 199, 89, 0.12);
}

.task-meta {
  margin-top: 6px;
  color: var(--app-text-tertiary);
  font-size: 12px;
}

p {
  color: var(--app-text-secondary);
  line-height: 1.55;
}

.card-actions {
  margin-top: 10px;
}

@media (max-width: 768px) {
  .board {
    display: flex;
    flex-direction: column;
    overflow-x: visible;
  }

  .task-column {
    min-height: 0;
  }

  .task-card :deep(.el-select) {
    width: 100%;
  }
}
</style>
