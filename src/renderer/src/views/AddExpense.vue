<template>
  <div class="add-expense-page">
    <div class="page-card">
      <h2 class="page-title">✏️ 记一笔</h2>

      <van-form @submit="submitExpense">
        <!-- 金额 -->
        <van-field
          v-model="form.amount"
          type="number"
          label="金额"
          placeholder="0.00"
          size="large"
          :rules="[{ required: true, message: '请输入金额' }]"
        >
          <template #left-icon>
            <span style="color: #999; font-weight: 700; font-size: 20px;">¥</span>
          </template>
        </van-field>

        <!-- 分类 -->
        <van-field
          label="消费分类"
          readonly
          :model-value="categoryLabel"
          placeholder="请选择分类"
          is-link
          @click="showCategoryPicker = true"
          :rules="[{ required: true, message: '请选择分类' }]"
        />

        <!-- 日期 -->
        <van-field
          v-model="form.date"
          label="日期"
          readonly
          is-link
          @click="showDatePicker = true"
        />

        <!-- 备注 -->
        <van-field
          v-model="form.note"
          label="备注"
          placeholder="例如：午餐外卖、打车去公司..."
          type="textarea"
          rows="2"
          maxlength="200"
          show-word-limit
        />

        <!-- 按钮 -->
        <div style="margin: 20px 16px; display: flex; gap: 12px;">
          <van-button
            type="primary"
            block
            round
            native-type="submit"
            :loading="submitting"
          >
            保存记录
          </van-button>
          <van-button block round @click="resetForm">
            重置
          </van-button>
        </div>
      </van-form>
    </div>

    <!-- 分类选择弹窗 -->
    <van-popup v-model:show="showCategoryPicker" position="bottom" round>
      <CategoryPicker v-model="form.categoryId" @done="showCategoryPicker = false" />
    </van-popup>

    <!-- 日期选择弹窗 -->
    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        v-model="currentDate"
        title="选择日期"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'
import { database } from '@/database'
import CategoryPicker from '@/components/CategoryPicker.vue'

const router = useRouter()
const submitting = ref(false)
const showCategoryPicker = ref(false)
const showDatePicker = ref(false)

const form = reactive({
  amount: '',
  categoryId: null as number | null,
  date: new Date().toISOString().split('T')[0],
  note: ''
})

const categoryLabel = ref('')

// 监听分类选择，自动更新显示的分类名称
watch(() => form.categoryId, async (newId) => {
  if (!newId) {
    categoryLabel.value = ''
    return
  }
  const data = await database.getAllCategories()
  const sec = data.secondary.find(c => c.id === newId)
  if (sec) {
    const pri = data.primary.find(c => c.id === sec.parent_id)
    categoryLabel.value = pri ? `${pri.icon} ${pri.name} · ${sec.name}` : sec.name
  }
})

// 日期选择器数据
const currentDate = ref([
  new Date().getFullYear().toString(),
  (new Date().getMonth() + 1).toString().padStart(2, '0'),
  new Date().getDate().toString().padStart(2, '0')
])
const minDate = new Date(2020, 0, 1)
const maxDate = new Date(2030, 11, 31)

function onDateConfirm({ selectedValues }: { selectedValues: string[] }) {
  form.date = `${selectedValues[0]}-${selectedValues[1].padStart(2, '0')}-${selectedValues[2].padStart(2, '0')}`
  showDatePicker.value = false
}

function resetForm() {
  form.amount = ''
  form.categoryId = null
  form.date = new Date().toISOString().split('T')[0]
  form.note = ''
  categoryLabel.value = ''
}

async function submitExpense() {
  if (!form.amount || Number(form.amount) <= 0) {
    showToast('请输入金额')
    return
  }
  if (!form.categoryId) {
    showToast('请选择分类')
    return
  }

  submitting.value = true
  try {
    await database.addExpense({
      amount: Number(form.amount),
      categoryId: form.categoryId!,
      date: form.date,
      note: form.note
    })
    showToast('记账成功！')
    resetForm()
    router.push('/')
  } catch {
    showToast('保存失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.add-expense-page {
  padding: 12px;
}

.add-expense-page .page-title {
  margin-bottom: 8px;
}
</style>
