<template>
  <div class="category-picker">
    <div class="picker-row">
      <!-- 一级分类 -->
      <el-select
        v-model="selectedPrimaryId"
        placeholder="选择大类"
        size="large"
        @change="onPrimaryChange"
        style="width: 160px;"
      >
        <el-option
          v-for="cat in primaryCategories"
          :key="cat.id"
          :label="cat.icon + ' ' + cat.name"
          :value="cat.id"
        />
      </el-select>

      <!-- 二级分类 -->
      <el-select
        v-model="selectedSecondaryId"
        placeholder="选择小类"
        size="large"
        :disabled="!selectedPrimaryId"
        @change="onSecondaryChange"
        style="width: 180px;"
      >
        <el-option
          v-for="cat in secondaryCategories"
          :key="cat.id"
          :label="cat.name"
          :value="cat.id"
        />
      </el-select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps<{
  modelValue?: number | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  'change': [value: number | null]
}>()

const primaryCategories = ref<CategoryRow[]>([])
const secondaryCategories = ref<CategoryRow[]>([])
const selectedPrimaryId = ref<number | null>(null)
const selectedSecondaryId = ref<number | null>(null)

async function loadCategories() {
  const data = await window.api.getAllCategories()
  primaryCategories.value = data.primary
}

function findSecondaryPrimaryId(secondaryId: number): number | null {
  for (const cat of secondaryCategories.value) {
    if (cat.id === secondaryId) return cat.parent_id
  }
  // If not found in current list, we need broader search (not ideal but handles edge case)
  return null
}

async function onPrimaryChange(primaryId: number | null) {
  if (primaryId) {
    secondaryCategories.value = await window.api.getSecondaryCategories(primaryId)
  } else {
    secondaryCategories.value = []
  }
  selectedSecondaryId.value = null
  emit('update:modelValue', null)
  emit('change', null)
}

function onSecondaryChange(secondaryId: number | null) {
  emit('update:modelValue', secondaryId)
  emit('change', secondaryId)
}

// 如果传入了初始值，自动定位
async function initWithValue() {
  if (props.modelValue) {
    const allData = await window.api.getAllCategories()
    const secCat = allData.secondary.find(c => c.id === props.modelValue)
    if (secCat && secCat.parent_id) {
      selectedPrimaryId.value = secCat.parent_id
      secondaryCategories.value = await window.api.getSecondaryCategories(secCat.parent_id)
      selectedSecondaryId.value = secCat.id
    }
  }
}

onMounted(async () => {
  await loadCategories()
  await initWithValue()
})
</script>

<style scoped>
.picker-row {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
