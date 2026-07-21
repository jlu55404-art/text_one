<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <span class="logo">📒</span>
      <h1>jialu记账</h1>
    </div>
    <nav class="sidebar-nav">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ active: isActive(item.path) }"
      >
        <span class="nav-icon">{{ item.icon }}</span>
        <span class="nav-label">{{ item.label }}</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const menuItems = [
  { path: '/', icon: '📊', label: '首页' },
  { path: '/add', icon: '✏️', label: '记一笔' },
  { path: '/list', icon: '📋', label: '账单列表' },
  { path: '/statistics', icon: '📈', label: '统计分析' },
  { path: '/settings', icon: '⚙️', label: '设置' }
]

function isActive(path: string): boolean {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<style scoped>
.sidebar {
  width: 180px;
  min-width: 180px;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  user-select: none;
}

.sidebar-header {
  padding: 24px 16px 20px;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo {
  font-size: 32px;
  display: block;
  margin-bottom: 8px;
}

.sidebar-header h1 {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #e0e0e0;
  letter-spacing: 2px;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #a0a0b8;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  cursor: pointer;
}

.nav-item:hover {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.05);
}

.nav-item.active {
  color: #fff;
  background-color: rgba(64, 158, 255, 0.15);
  border-left-color: #409eff;
}

.nav-icon {
  font-size: 18px;
  margin-right: 10px;
  width: 24px;
  text-align: center;
}

.nav-label {
  font-weight: 500;
}
</style>
