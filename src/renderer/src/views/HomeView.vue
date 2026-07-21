<template>
  <div class="home">
    <!-- 今日消费概览 -->
    <div class="today-overview">
      <p class="overview-label">今日消费</p>
      <p class="overview-amount">¥{{ todayTotal.toFixed(2) }}</p>
    </div>

    <!-- 快捷记账 -->
    <div class="page-card quick-add">
      <h3 class="section-title">快捷记账</h3>
      <van-field
        v-model="quickAmount"
        type="number"
        placeholder="输入金额"
        size="large"
        class="amount-field"
        @keyup.enter="quickAddExpense"
      >
        <template #left-icon>
          <span style="color: #999; font-weight: 600; font-size: 18px;">¥</span>
        </template>
      </van-field>
      <CategoryPicker v-model="quickCategoryId" />
      <van-button
        type="primary"
        block
        round
        @click="quickAddExpense"
        :disabled="!canQuickAdd"
        style="margin-top: 12px;"
      >
        记一笔
      </van-button>
    </div>

    <!-- 今日消费列表 -->
    <div class="page-card today-list">
      <h3 class="section-title">今日账单</h3>
      <div v-if="todayList.length === 0" class="empty-tip">
        <van-empty description="今天还没有消费记录" />
      </div>
      <van-cell
        v-for="expense in todayList"
        :key="expense.id"
        :title="(expense.primary_category_name || '') + ' · ' + expense.category_name"
        :label="expense.note || undefined"
        :value="'¥' + expense.amount.toFixed(2)"
        value-class="expense-value"
      >
        <template #icon>
          <span class="expense-icon">{{ expense.primary_category_icon || expense.category_icon }}</span>
        </template>
      </van-cell>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { showToast } from 'vant'
import { database } from '@/database'
import CategoryPicker from '@/components/CategoryPicker.vue'

const todayTotal = ref(0)
const todayList = ref<ExpenseRow[]>([])
const quickAmount = ref('')
const quickCategoryId = ref<number | null>(null)

const canQuickAdd = computed(() => {
  return quickAmount.value && Number(quickAmount.value) > 0 && quickCategoryId.value !== null
})

async function loadTodayData() {
  todayTotal.value = await database.getTodayTotal()
  todayList.value = await database.getTodayList()
}

async function quickAddExpense() {
  if (!canQuickAdd.value) return
  const today = new Date().toISOString().split('T')[0]
  try {
    await database.addExpense({
      amount: Number(quickAmount.value),
      categoryId: quickCategoryId.value!,
      date: today
    })
    showToast('记账成功！')
    quickAmount.value = ''
    quickCategoryId.value = null
    await loadTodayData()
  } catch {
    showToast('保存失败，请重试')
  }
}

onMounted(() => {
  loadTodayData()
})
</script>

<style scoped>
.home {
  padding: 12px;
}

.today-overview {
  text-align: center;
  padding: 24px 16px;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
  color: #fff;
  border-radius: 12px;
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
  margin-bottom: 12px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #1a1a2e;
}

.expense-icon {
  font-size: 24px;
  margin-right: 8px;
  display: flex;
  align-items: center;
}

.expense-value {
  font-weight: 700;
  color: #e74c3c;
  font-size: 16px;
}

.today-list {
  min-height: 100px;
}
</style>
