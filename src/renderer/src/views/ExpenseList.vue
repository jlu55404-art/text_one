<template>
  <div class="expense-list-page">
    <div class="page-card">
      <h2 class="page-title">📋 账单列表</h2>

      <!-- 筛选栏 -->
      <div class="filter-bar">
        <el-date-picker
          v-model="filterMonth"
          type="month"
          placeholder="选择月份"
          format="YYYY-MM"
          value-format="YYYY-MM"
          @change="loadExpenses"
          clearable
          style="width: 160px;"
        />
        <el-select
          v-model="filterCategoryId"
          placeholder="全部分类"
          clearable
          @change="loadExpenses"
          style="width: 180px;"
        >
          <el-option
            v-for="cat in primaryCategories"
            :key="cat.id"
            :label="cat.icon + ' ' + cat.name"
            :value="cat.id"
          />
        </el-select>
        <span class="filter-total" v-if="expenseList.length > 0">
          共 {{ expenseList.length }} 条，合计：
          <span class="amount-text">¥{{ totalAmount.toFixed(2) }}</span>
        </span>
      </div>

      <!-- 账单列表 -->
      <div v-if="expenseList.length === 0" class="empty-tip">
        <p>📭 没有符合条件的账单记录</p>
      </div>
      <div v-else class="expense-table-wrapper">
        <table class="expense-table">
          <thead>
            <tr>
              <th>日期</th>
              <th>分类</th>
              <th>备注</th>
              <th class="amount-col">金额</th>
              <th class="action-col">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="expense in expenseList" :key="expense.id">
              <td class="date-cell">{{ expense.date }}</td>
              <td>
                <span class="cat-tag">
                  {{ expense.primary_category_icon }} {{ expense.primary_category_name }} · {{ expense.category_name }}
                </span>
              </td>
              <td class="note-cell">{{ expense.note || '-' }}</td>
              <td class="amount-cell">¥{{ expense.amount.toFixed(2) }}</td>
              <td class="action-cell">
                <el-button size="small" type="danger" text @click="deleteExpense(expense.id)">
                  删除
                </el-button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const expenseList = ref<ExpenseRow[]>([])
const primaryCategories = ref<CategoryRow[]>([])
const filterMonth = ref('')
const filterCategoryId = ref<number | null>(null)

const totalAmount = computed(() => {
  return expenseList.value.reduce((sum, e) => sum + e.amount, 0)
})

async function loadExpenses() {
  const filters: { startDate?: string; endDate?: string; categoryId?: number } = {}

  if (filterMonth.value) {
    filters.startDate = filterMonth.value + '-01'
    // 计算月末日期
    const [year, month] = filterMonth.value.split('-').map(Number)
    const lastDay = new Date(year, month, 0).getDate()
    filters.endDate = `${filterMonth.value}-${String(lastDay).padStart(2, '0')}`
  }

  if (filterCategoryId.value) {
    filters.categoryId = filterCategoryId.value
  }

  expenseList.value = await window.api.getExpenseList(filters)
}

async function deleteExpense(id: number) {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await window.api.deleteExpense(id)
    ElMessage.success('已删除')
    await loadExpenses()
  } catch {
    // 用户取消
  }
}

onMounted(async () => {
  const data = await window.api.getAllCategories()
  primaryCategories.value = data.primary
  await loadExpenses()
})
</script>

<style scoped>
.expense-list-page {
  max-width: 900px;
  margin: 0 auto;
}

.filter-bar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.filter-total {
  margin-left: auto;
  font-size: 14px;
  color: #666;
}

.empty-tip {
  text-align: center;
  color: #999;
  padding: 60px 0;
  font-size: 16px;
}

.expense-table-wrapper {
  overflow-x: auto;
}

.expense-table {
  width: 100%;
  border-collapse: collapse;
}

.expense-table th {
  text-align: left;
  padding: 12px 12px;
  font-weight: 600;
  color: #666;
  border-bottom: 2px solid #ebeef5;
  font-size: 13px;
  white-space: nowrap;
}

.expense-table td {
  padding: 14px 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.expense-table tbody tr:hover {
  background-color: #f8fafc;
}

.date-cell {
  color: #666;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.cat-tag {
  display: inline-block;
  padding: 2px 8px;
  background-color: #f0f2f5;
  border-radius: 4px;
  font-size: 13px;
}

.note-cell {
  color: #999;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.amount-cell {
  font-weight: 700;
  color: #e74c3c;
  text-align: right;
  white-space: nowrap;
}

.amount-col {
  text-align: right;
}

.action-cell {
  text-align: center;
}
</style>
