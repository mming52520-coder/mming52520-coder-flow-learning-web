<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settingsStore'

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()
const navDrawerVisible = ref(false)

const menuItems = [
  { path: '/', label: '首页仪表盘' },
  { path: '/flow-session', label: '今日心流训练' },
  { path: '/tasks', label: '学习任务管理' },
  { path: '/evidence', label: '内部证据表' },
  { path: '/affirmation', label: '肯定冲动控制' },
  { path: '/growth-plan', label: '90天建设计划' },
  { path: '/weekly-review', label: '周复盘' },
  { path: '/settings', label: '设置中心' },
]

const activePath = computed(() => route.path)
const title = computed(() => route.meta.title || '心流学习系统')

watch(
  () => route.path,
  () => {
    navDrawerVisible.value = false
  },
)
</script>

<template>
  <el-container class="app-shell">
    <el-aside width="236px" class="sidebar desktop-sidebar">
      <div class="brand">
        <div class="brand-mark">FL</div>
        <div>
          <div class="brand-title">心流学习系统</div>
          <div class="brand-subtitle">内部证据驱动</div>
        </div>
      </div>
      <el-menu :default-active="activePath" router class="nav-menu">
        <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="topbar">
        <el-button class="mobile-menu-button" plain @click="navDrawerVisible = true">导航</el-button>
        <div class="topbar-copy">
          <div class="topbar-title">{{ title }}</div>
        </div>
        <div class="topbar-reminder">{{ settingsStore.settings.reminderText }}</div>
        <el-button type="primary" plain @click="router.push('/flow-session')">今日训练</el-button>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>

    <el-drawer v-model="navDrawerVisible" title="心流学习系统" direction="ltr" size="280px">
      <el-menu :default-active="activePath" router class="mobile-nav-menu">
        <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-drawer>
  </el-container>
</template>

<style scoped lang="scss">
@use '../styles/variables.scss' as *;

.app-shell {
  min-height: 100vh;
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  background: rgba(255, 255, 255, 0.72);
  border-right: 1px solid var(--app-border);
  box-shadow: 12px 0 38px rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(20px);
}

.brand {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 24px 20px 18px;
  color: var(--app-text-primary);
}

.brand-mark {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(145deg, var(--app-blue), #66aef2);
  color: #fff;
  font-weight: 700;
  box-shadow: 0 10px 24px rgba(0, 113, 227, 0.18);
}

.brand-title {
  font-weight: 700;
}

.brand-subtitle {
  margin-top: 3px;
  color: var(--app-text-tertiary);
  font-size: 12px;
}

.nav-menu {
  border-right: 0;
  background: transparent;

  :deep(.el-menu-item) {
    height: 46px;
    color: var(--app-text-secondary);
    margin: 6px 12px;
    border-radius: 999px;
    font-weight: 520;
  }

  :deep(.el-menu-item:hover),
  :deep(.el-menu-item.is-active) {
    color: var(--app-blue);
    background: var(--app-blue-soft);
  }
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 76px;
  padding: 16px 34px;
  background: rgba(245, 245, 247, 0.72);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(18px);
}

.topbar-copy {
  min-width: 0;
}

.mobile-menu-button {
  display: none;
}

.topbar-title {
  color: var(--app-text-primary);
  font-weight: 700;
}

.topbar-reminder {
  flex: 1;
  max-width: 560px;
  padding: 10px 16px;
  color: var(--app-text-secondary);
  font-size: 13px;
  text-align: center;
  background: rgba(255, 255, 255, 0.64);
  border: 1px solid var(--app-border);
  border-radius: 999px;
}

.main-content {
  padding: 34px 42px 56px;
}

@media (max-width: 768px) {
  .desktop-sidebar {
    display: none;
  }

  .mobile-menu-button {
    display: inline-flex;
    flex: none;
  }

  .topbar {
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    min-height: auto;
    padding: 12px 14px;
  }

  .topbar-copy {
    flex: 1;
    min-width: 140px;
  }

  .topbar-reminder {
    display: -webkit-box;
    flex: 1 1 100%;
    order: 3;
    max-width: none;
    overflow: hidden;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    text-align: left;
  }

  .main-content {
    padding: 16px 14px 28px;
  }

  .mobile-nav-menu {
    border-right: 0;
  }

  :deep(.el-drawer__body) {
    padding: 0 12px 18px;
  }
}
</style>
