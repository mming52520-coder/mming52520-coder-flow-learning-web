<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { LearningTask } from '../types/task'
import { today } from '../utils/date'

const props = defineProps<{
  modelValue?: Partial<LearningTask>
}>()

const emit = defineEmits<{
  submit: [value: Partial<LearningTask>]
}>()

function createDefaultForm(): Partial<LearningTask> {
  return {
    title: '',
    description: '',
    mainProject: '',
    stage: '',
    priority: 'medium',
    plannedDate: today(),
    outputType: 'note',
    outputLink: '',
  }
}

const form = reactive<Partial<LearningTask>>({
  title: '',
  description: '',
  mainProject: '',
  stage: '',
  priority: 'medium',
  plannedDate: today(),
  outputType: 'note',
  outputLink: '',
})

watch(
  () => props.modelValue,
  (value) => Object.assign(form, createDefaultForm(), value || {}),
  { immediate: true },
)
</script>

<template>
  <el-form label-position="top" class="task-form">
    <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
    <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
    <div class="grid grid-2">
      <el-form-item label="主线项目"><el-input v-model="form.mainProject" /></el-form-item>
      <el-form-item label="阶段"><el-input v-model="form.stage" /></el-form-item>
      <el-form-item label="优先级">
        <el-select v-model="form.priority">
          <el-option label="低" value="low" />
          <el-option label="中" value="medium" />
          <el-option label="高" value="high" />
        </el-select>
      </el-form-item>
      <el-form-item label="计划日期"><el-date-picker v-model="form.plannedDate" type="date" value-format="YYYY-MM-DD" /></el-form-item>
      <el-form-item label="输出类型">
        <el-select v-model="form.outputType">
          <el-option label="笔记" value="note" />
          <el-option label="代码" value="code" />
          <el-option label="报告" value="report" />
          <el-option label="实验" value="experiment" />
          <el-option label="PPT" value="ppt" />
          <el-option label="其他" value="other" />
        </el-select>
      </el-form-item>
      <el-form-item label="输出链接"><el-input v-model="form.outputLink" /></el-form-item>
    </div>
    <el-button type="primary" @click="emit('submit', { ...form })">保存任务</el-button>
  </el-form>
</template>
