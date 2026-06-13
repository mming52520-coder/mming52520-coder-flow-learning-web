import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '首页仪表盘' } },
  {
    path: '/flow-session',
    name: 'FlowSession',
    component: () => import('../views/FlowSession.vue'),
    meta: { title: '今日心流训练' },
  },
  { path: '/tasks', name: 'TaskBoard', component: () => import('../views/TaskBoard.vue'), meta: { title: '学习任务管理' } },
  {
    path: '/evidence',
    name: 'EvidenceLog',
    component: () => import('../views/EvidenceLog.vue'),
    meta: { title: '内部证据表' },
  },
  {
    path: '/affirmation',
    name: 'AffirmationControl',
    component: () => import('../views/AffirmationControl.vue'),
    meta: { title: '肯定冲动控制' },
  },
  {
    path: '/growth-plan',
    name: 'GrowthPlan',
    component: () => import('../views/GrowthPlan.vue'),
    meta: { title: '90天建设计划' },
  },
  {
    path: '/weekly-review',
    name: 'WeeklyReview',
    component: () => import('../views/WeeklyReview.vue'),
    meta: { title: '周复盘' },
  },
  { path: '/settings', name: 'Settings', component: () => import('../views/Settings.vue'), meta: { title: '设置中心' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
