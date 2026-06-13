<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  hint?: string
}>()
</script>

<template>
  <div class="stat-card">
    <div class="stat-orb" />
    <div class="stat-label">{{ label }}</div>
    <div class="stat-value">{{ value }}</div>
    <div v-if="hint" class="stat-hint">{{ hint }}</div>
  </div>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.stat-card {
  position: relative;
  min-height: 138px;
  padding: 22px;
  overflow: hidden;
  background: var(--app-card-bg);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-lg);
  box-shadow: var(--app-shadow-card);
  backdrop-filter: blur(18px);
}

.stat-orb {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--app-blue-soft);
}

.stat-label {
  position: relative;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 650;
}

.stat-value {
  position: relative;
  margin-top: 16px;
  color: var(--app-text-primary);
  font-size: clamp(30px, 4vw, 44px);
  line-height: 1;
  font-weight: 760;
  letter-spacing: 0;
}

.stat-hint {
  position: relative;
  margin-top: 10px;
  color: var(--app-text-tertiary);
  font-size: 12px;
}
</style>
