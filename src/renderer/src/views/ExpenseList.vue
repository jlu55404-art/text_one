<template>
  <div class="expense-list-page">
    <!-- 筛选栏 -->
    <div class="filter-bar">
      <van-field
        v-model="filterMonthText"
        readonly
        is-link
        placeholder="选择月份"
        @click="showMonthPicker = true"
        style="flex: 1; min-width: 0;"
      />
      <van-field
        v-model="filterCategoryText"
        readonly
        is-link
        placeholder="全部分类"
        @click="showCategoryFilter = true"
        style="flex: 1; min-width: 0;"
      />
    </div>

    <!-- 合计 -->
    <div class="summary-bar" v-if="expenseList.length > 0">
      <span>共 {{ expenseList.length }} 条，合计：</span>
      <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
    </div>

    <!-- 列表 -->
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div v-if="expenseList.length === 0" class="empty-tip">
        <van-empty description="没有符合条件的账单" />
      </div>
      <van-cell
        v-for="expense in expenseList"
        :key="expense.id"
        :title="expense.date"
        :label="(expense.primary_category_icon || '') + ' ' + (expense.primary_category_name || '') + ' · ' + expense.category_name + (expense.note ? ' — ' + expense.note : '')"
        :value="'¥' + expense.amount.toFixed(2)"
        value-class="list-amount"
        swipeable
      >
        <template #right-icon>
          <van-button
            size="small"
            type="danger"
            plain
            round
            @click.stop="deleteExpense(expense.id)"
            style="margin-left: 8px;"
          >
            删除
          </van-button>
        </template>
      </van-cell>
    </van-pull-refresh>

    <!-- 月份选择 -->
    <van-popup v-model:show="showMonthPicker" position="bottom" round>
      <van-date-picker
        v-model="currentMonthPicker"
        title="选择月份"
        :columns-type="['year', 'month']"
        :min-date="new Date(2020, 0, 1)"
        :max-date="new Date(2030, 11, 31)"
        @confirm="onMonthConfirm"
        @cancel="showMonthPicker = false"
      />
    </van-popup>

    <!-- 分类筛选 -->
    <van-popup v-model:show="showCategoryFilter" position="bottom" round>
      <van-picker
        title="选择分类"
        :columns="categoryColumns"
        @confirm="onCategoryConfirm"
        @cancel="showCategoryFilter = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { showToast, showConfirmDialog } from 'vant'
import { database } from '@/database'

const expenseList = ref<ExpenseRow[]>([])
const filterMonth = ref('')
const filterMonthText = ref('')
const filterCategoryId = ref<number | null>(null)
const filterCategoryText = ref('')
const primaryCategories = ref<{ id: number; name: string; icon: string }[]>([])
const refreshing = ref(false)

const showMonthPicker = ref(false)
const showCategoryFilter = ref(false)

const currentMonthPicker = ref([
  new Date().getFullYear().toString(),
  (new Date().getMonth() + 1).toString().padStart(2, '0')
])

const categoryColumns = computed(() => {
  return [
    { text: '全部分类', value: 0 },
    ...primaryCategories.value.map(c => ({ text: c.icon + ' ' + c.name, value: c.id }))
  ]
})

const totalAmount = computed(() => {
  return expenseList.value.reduce((sum, e) => sum + e.amount, 0)
})

async function loadExpenses() {
  const filters: { startDate?: string; endDate?: string; categoryId?: number } = {}

  if (filterMonth.value) {
    filters.startDate = filterMonth.value + '-01'
    const [year, month] = filterMonth.value.split('-').map(Number)
    const lastDay = new Date(year, month, 0).getDate()
    filters.endDate = `${filterMonth.value}-${String(lastDay).padStart(2, '0')}`
  }

  if (filterCategoryId.value) {
    filters.categoryId = filterCategoryId.value
  }

  expenseList.value = await database.getExpenseList(filters)
}

function onMonthConfirm({ selectedValues }: { selectedValues: string[] }) {
  const month = `${selectedValues[0]}-${selectedValues[1].padStart(2, '0')}`
  filterMonth.value = month
  filterMonthText.value = month
  showMonthPicker.value = false
  loadExpenses()
}

function onCategoryConfirm({ selectedOptions }: { selectedOptions: { text: string; value: number }[] }) {
  const opt = selectedOptions[0]
  if (opt.value === 0) {
    filterCategoryId.value = null
    filterCategoryText.value = ''
  } else {
    filterCategoryId.value = opt.value
    filterCategoryText.value = opt.text
  }
  showCategoryFilter.value = false
  loadExpenses()
}

async function deleteExpense(id: number) {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: '确定要删除这条记录吗？'
    })
    await database.deleteExpense(id)
    showToast('已删除')
    await loadExpenses()
  } catch {
    // 用户取消
  }
}

async function onRefresh() {
  await loadExpenses()
  refreshing.value = false
}

onMounted(async () => {
  const data = await database.getAllCategories()
  primaryCategories.value = data.primary
  await loadExpenses()
})
</script>

<style scoped>
.expense-list-page {
  padding: 12px;
}

.filter-bar {
  display: flex;
  gap: 8px;
}

.summary-bar {
  padding: 12px 16px;
  font-size: 14px;
  color: #666;
  text-align: right;
}

.total-amount {
  font-weight: 700;
  color: #e74c3c;
  font-size: 18px;
}

.list-amount {
  font-weight: 700;
  color: #e74c3c;
  font-size: 15px;
  flex-shrink: 0;
}

.empty-tip {
  padding-top: 40px;
}
</style>
