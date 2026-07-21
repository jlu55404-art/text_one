<template>
  <div class="home">
    <!-- 今日消费概览 -->
    <div class="page-card today-overview">
      <p class="overview-label">今日消费</p>
      <p class="overview-amount">¥{{ todayTotal.toFixed(2) }}</p>
    </div>

    <!-- 快捷记账 -->
    <div class="page-card quick-add">
      <h3 class="section-title">快捷记账</h3>
      <div class="quick-add-form">
        <el-input
          v-model="quickAmount"
          placeholder="输入金额"
          type="number"
          size="large"
          class="amount-input"
          @keyup.enter="quickAddExpense"
        >
          <template #prefix>
            <span style="color: #999; font-weight: 600;">¥</span>
          </template>
        </el-input>
        <CategoryPicker v-model="quickCategoryId" @change="onQuickCategoryChange" />
        <el-button type="primary" size="large" @click="quickAddExpense" :disabled="!canQuickAdd">
          记一笔
        </el-button>
      </div>
    </div>

    <!-- 今日消费列表 -->
    <div class="page-card today-list">
      <h3 class="section-title">今日账单</h3>
      <div v-if="todayList.length === 0" class="empty-tip">
        <p>😊 今天还没有消费记录</p>
      </div>
      <div v-else class="expense-items">
        <div v-for="expense in todayList" :key="expense.id" class="expense-item">
          <span class="expense-icon">{{ expense.primary_category_icon || expense.category_icon }}</span>
          <div class="expense-info">
            <span class="expense-category">{{ expense.primary_category_name }} · {{ expense.category_name }}</span>
            <span class="expense-note" v-if="expense.note">{{ expense.note }}</span>
          </div>
          <span class="expense-amount">¥{{ expense.amount.toFixed(2) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import CategoryPicker from '@/components/CategoryPicker.vue'

const todayTotal = ref(0)
const todayList = ref<ExpenseRow[]>([])
const quickAmount = ref('')
const quickCategoryId = ref<number | null>(null)

const canQuickAdd = computed(() => {
  return quickAmount.value && Number(quickAmount.value) > 0 && quickCategoryId.value !== null
})

async function loadTodayData() {
  todayTotal.value = await window.api.getTodayTotal()
  todayList.value = await window.api.getTodayList()
}

function onQuickCategoryChange(_categoryId: number | null) {
  // handled by v-model
}

async function quickAddExpense() {
  if (!canQuickAdd.value) return
  const today = new Date().toISOString().split('T')[0]
  await window.api.addExpense({
    amount: Number(quickAmount.value),
    categoryId: quickCategoryId.value!,
    date: today
  })
  ElMessage.success('记账成功！')
  quickAmount.value = ''
  quickCategoryId.value = null
  await loadTodayData()
}

onMounted(() => {
  loadTodayData()
})
</script>

<style scoped>
.home {
  max-width: 800px;
  margin: 0 auto;
}

.today-overview {
  text-align: center;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
  color: #fff;
}

.overview-label {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.overview-amount {
  font-size: 42px;
  font-weight: 700;
  letter-spacing: 2px;
}

.quick-add {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1a1a2e;
}

.quick-add-form {
  display: flex;
  gap: 12px;
  align-items: center;
}

.amount-input {
  width: 200px;
  flex-shrink: 0;
}

.today-list {
  min-height: 200px;
}

.empty-tip {
  text-align: center;
  color: #999;
  padding: 40px 0;
  font-size: 15px;
}

.expense-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.expense-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.expense-item:hover {
  background-color: #f5f7fa;
}

.expense-icon {
  font-size: 28px;
  margin-right: 12px;
}

.expense-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.expense-category {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.expense-note {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

.expense-amount {
  font-size: 18px;
  font-weight: 700;
  color: #e74c3c;
}
</style>
