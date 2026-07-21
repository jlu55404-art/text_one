<template>
  <div class="add-expense-page">
    <div class="page-card">
      <h2 class="page-title">✏️ 记一笔</h2>

      <el-form label-position="top" size="large" @submit.prevent="submitExpense">
        <!-- 金额 -->
        <el-form-item label="金额 (¥)">
          <el-input
            v-model="form.amount"
            placeholder="0.00"
            type="number"
            :min="0"
            :step="0.01"
            style="max-width: 300px;"
            class="amount-field"
          >
            <template #prefix>
              <span style="color: #999; font-weight: 600; font-size: 18px;">¥</span>
            </template>
          </el-input>
        </el-form-item>

        <!-- 分类 -->
        <el-form-item label="消费分类">
          <CategoryPicker v-model="form.categoryId" />
        </el-form-item>

        <!-- 日期 -->
        <el-form-item label="日期">
          <el-date-picker
            v-model="form.date"
            type="date"
            placeholder="选择日期"
            format="YYYY/MM/DD"
            value-format="YYYY-MM-DD"
            style="max-width: 300px;"
          />
        </el-form-item>

        <!-- 备注 -->
        <el-form-item label="备注（可选）">
          <el-input
            v-model="form.note"
            placeholder="例如：午餐外卖、打车去公司..."
            type="textarea"
            :rows="2"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <!-- 提交 -->
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            @click="submitExpense"
            :disabled="!canSubmit"
            :loading="submitting"
          >
            💾 保存记录
          </el-button>
          <el-button size="large" @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import CategoryPicker from '@/components/CategoryPicker.vue'

const router = useRouter()
const submitting = ref(false)

const form = reactive({
  amount: '',
  categoryId: null as number | null,
  date: new Date().toISOString().split('T')[0],
  note: ''
})

const canSubmit = computed(() => {
  return form.amount && Number(form.amount) > 0 && form.categoryId !== null && form.date
})

function resetForm() {
  form.amount = ''
  form.categoryId = null
  form.date = new Date().toISOString().split('T')[0]
  form.note = ''
}

async function submitExpense() {
  if (!canSubmit.value) return
  submitting.value = true
  try {
    await window.api.addExpense({
      amount: Number(form.amount),
      categoryId: form.categoryId!,
      date: form.date,
      note: form.note
    })
    ElMessage.success('记账成功！')
    resetForm()
    // 跳转到首页查看
    router.push('/')
  } catch (err) {
    ElMessage.error('保存失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.add-expense-page {
  max-width: 600px;
  margin: 0 auto;
}

.amount-field :deep(.el-input__inner) {
  font-size: 24px;
  font-weight: 700;
  height: 56px;
}
</style>
