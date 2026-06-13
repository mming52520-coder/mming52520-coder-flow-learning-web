<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="empty-state">
    <div class="empty-dot" />
    <div class="empty-title">{{ title }}</div>
    <div v-if="description" class="empty-description">{{ description }}</div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.empty-state {
  padding: 34px 24px;
  text-align: center;
  color: var(--app-text-secondary);
  background: rgba(255, 255, 255, 0.52);
  border: 1px dashed var(--app-border);
  border-radius: var(--app-radius-md);
}

.empty-dot {
  width: 42px;
  height: 42px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: var(--app-blue-soft);
}

.empty-title {
  color: var(--app-text-primary);
  font-weight: 700;
}

.empty-description {
  margin-top: 8px;
  line-height: 1.6;
}
</style>
