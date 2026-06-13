<script setup lang="ts">
import type { Evidence } from '../types/evidence'

defineProps<{
  evidence: Evidence
  readonly?: boolean
}>()

defineEmits<{
  edit: [evidence: Evidence]
  delete: [id: string]
}>()
</script>

<template>
  <div class="evidence-card">
    <div class="card-head">
      <strong>{{ evidence.date }}</strong>
      <div v-if="!readonly" class="actions">
        <el-button size="small" text @click="$emit('edit', evidence)">编辑</el-button>
        <el-button size="small" text type="danger" @click="$emit('delete', evidence.id)">删除</el-button>
      </div>
    </div>
    <p><span>完成事实</span>{{ evidence.completedFact }}</p>
    <p><span>克服阻力</span>{{ evidence.resistanceOvercome }}</p>
    <p><span>学到内容</span>{{ evidence.learnedPoint }}</p>
    <p><span>方法问题</span>{{ evidence.methodProblem }}</p>
    <p><span>明天行动</span>{{ evidence.nextSmallAction }}</p>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.evidence-card {
  padding: 22px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(255, 255, 255, 0.8));
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  box-shadow: var(--app-shadow-card);
}

.card-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
  color: var(--app-text-primary);
}

.actions {
  flex: none;
}

p {
  margin: 10px 0;
  color: var(--app-text-primary);
  line-height: 1.65;
}

span {
  display: inline-block;
  min-width: 72px;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 650;
}
</style>
