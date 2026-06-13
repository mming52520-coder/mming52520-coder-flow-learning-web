<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { v4 as uuidv4 } from 'uuid'
import EmptyState from '../components/EmptyState.vue'
import EvidenceCard from '../components/EvidenceCard.vue'
import { useEvidenceStore } from '../stores/evidenceStore'
import type { Evidence } from '../types/evidence'
import { today } from '../utils/date'
import { containsSelfAttack } from '../utils/validators'

const store = useEvidenceStore()
const editingId = ref('')
const form = reactive({
  date: today(),
  completedFact: '',
  resistanceOvercome: '',
  learnedPoint: '',
  methodProblem: '',
  nextSmallAction: '',
})

const sortedEvidences = computed(() => [...store.evidences].sort((a, b) => b.date.localeCompare(a.date)))

function reset() {
  editingId.value = ''
  Object.assign(form, { date: today(), completedFact: '', resistanceOvercome: '', learnedPoint: '', methodProblem: '', nextSmallAction: '' })
}

function edit(evidence: Evidence) {
  editingId.value = evidence.id
  Object.assign(form, evidence)
}

function submit() {
  if (!form.completedFact.trim()) return ElMessage.warning('请填写今天完成了什么。')
  if (Object.values(form).some((value) => containsSelfAttack(String(value)))) {
    return ElMessage.warning('请描述方法问题，不要评价人格。')
  }
  const now = new Date().toISOString()
  if (editingId.value) {
    store.updateEvidence(editingId.value, { ...form, updatedAt: now })
    ElMessage.success('内部证据已更新。')
  } else {
    store.addEvidence({ id: uuidv4(), ...form, createdAt: now, updatedAt: now })
    ElMessage.success('内部证据已保存。')
  }
  reset()
}

async function remove(id: string) {
  await ElMessageBox.confirm('确认删除这条内部证据吗？', '删除确认', { type: 'warning' })
  store.deleteEvidence(id)
  ElMessage.success('内部证据已删除。')
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <div>
        <h1 class="page-title">内部证据表</h1>
        <p class="page-subtitle">记录事实、阻力、方法问题和下一步行动，减少对外部评价的依赖。</p>
      </div>
    </div>
    <div class="panel">
      <h2 class="panel-title">{{ editingId ? '编辑证据' : '新增证据' }}</h2>
      <el-form label-position="top">
        <el-form-item label="日期"><el-date-picker v-model="form.date" type="date" value-format="YYYY-MM-DD" /></el-form-item>
        <el-form-item label="今天完成了什么"><el-input v-model="form.completedFact" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="今天克服了什么阻力"><el-input v-model="form.resistanceOvercome" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="今天学到了什么"><el-input v-model="form.learnedPoint" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="今天哪里做得不好"><el-input v-model="form.methodProblem" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="明天最小行动"><el-input v-model="form.nextSmallAction" type="textarea" :rows="2" /></el-form-item>
        <el-button type="primary" @click="submit">保存</el-button>
        <el-button @click="reset">取消</el-button>
      </el-form>
    </div>
    <div class="grid evidence-list">
      <EvidenceCard v-for="item in sortedEvidences" :key="item.id" :evidence="item" @edit="edit" @delete="remove" />
      <EmptyState v-if="!sortedEvidences.length" title="还没有内部证据" description="完成一次心流训练后，这里会自动生成记录。" />
    </div>
  </div>
</template>

<style scoped>
.evidence-list {
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

@media (max-width: 768px) {
  .evidence-list {
    grid-template-columns: 1fr;
  }
}
</style>
