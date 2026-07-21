<template>
  <div class="app-container">
    <main class="main-content">
      <router-view />
    </main>

    <!-- 底部导航栏 -->
    <van-tabbar v-model="activeTab" route :fixed="true" :safe-area-inset-bottom="true">
      <van-tabbar-item to="/" icon="home-o" name="home">首页</van-tabbar-item>
      <van-tabbar-item to="/add" icon="add-o" name="add">记一笔</van-tabbar-item>
      <van-tabbar-item to="/list" icon="bars" name="list">账单</van-tabbar-item>
      <van-tabbar-item to="/statistics" icon="chart-trending-o" name="statistics">统计</van-tabbar-item>
      <van-tabbar-item to="/settings" icon="setting-o" name="settings">设置</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeTab = ref('home')

// 根据当前路由设置激活的 tab
import { watch } from 'vue'
watch(
  () => route.path,
  (path) => {
    const name = path.replace('/', '') || 'home'
    activeTab.value = name
  },
  { immediate: true }
)
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f7f8fa;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 0 60px 0;
  -webkit-overflow-scrolling: touch;
}
</style>
