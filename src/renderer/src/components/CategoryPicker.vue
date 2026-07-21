<template>
  <div class="category-picker">
    <van-picker
      :columns="columns"
      @confirm="onConfirm"
      @cancel="onCancel"
      :default-index="defaultIndex"
      title="选择消费分类"
      show-toolbar
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { database } from '@/database'

const props = defineProps<{
  modelValue?: number | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  'done': []
}>()

const categories = ref<{ primary: CategoryRow[]; secondary: CategoryRow[] }>({ primary: [], secondary: [] })

const columns = computed(() => {
  const cols: { text: string; value: number | string; children?: { text: string; value: number }[] }[] = []

  for (const primary of categories.value.primary) {
    const children = categories.value.secondary
      .filter(c => c.parent_id === primary.id)
      .map(c => ({ text: c.name, value: c.id }))

    cols.push({
      text: primary.icon + ' ' + primary.name,
      value: primary.id,
      children: children.length > 0 ? children : [{ text: primary.name, value: primary.id }]
    })
  }

  return cols
})

// 查找当前选中值对应的列位置
const defaultIndex = ref<[number, number]>([0, 0])

async function findDefaultIndex() {
  if (!props.modelValue) return

  const data = await database.getAllCategories()
  const secCat = data.secondary.find(c => c.id === props.modelValue)
  if (secCat && secCat.parent_id) {
    const primaryIdx = data.primary.findIndex(c => c.id === secCat.parent_id)
    const secondaryIdx = data.secondary
      .filter(c => c.parent_id === secCat.parent_id)
      .findIndex(c => c.id === secCat.id)
    if (primaryIdx >= 0 && secondaryIdx >= 0) {
      defaultIndex.value = [primaryIdx, secondaryIdx]
    }
  }
}

function onConfirm({ selectedOptions }: { selectedOptions: { value: number; text: string }[] }) {
  // 取最后一列（二级分类）的值
  const lastOption = selectedOptions[selectedOptions.length - 1]
  const categoryId = lastOption.value

  emit('update:modelValue', categoryId)
  emit('done')
}

function onCancel() {
  emit('done')
}

onMounted(async () => {
  const data = await database.getAllCategories()
  categories.value = data
  await findDefaultIndex()
})
</script>

<style scoped>
.category-picker {
  padding: 0;
}
</style>
