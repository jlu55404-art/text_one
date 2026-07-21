import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { title: '首页' }
    },
    {
      path: '/add',
      name: 'add-expense',
      component: () => import('@/views/AddExpense.vue'),
      meta: { title: '记一笔' }
    },
    {
      path: '/list',
      name: 'expense-list',
      component: () => import('@/views/ExpenseList.vue'),
      meta: { title: '账单列表' }
    },
    {
      path: '/statistics',
      name: 'statistics',
      component: () => import('@/views/Statistics.vue'),
      meta: { title: '统计分析' }
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/Settings.vue'),
      meta: { title: '设置' }
    }
  ]
})

export default router
