<template>
  <div class="settings-page">
    <div class="page-card">
      <h2 class="page-title">⚙️ 分类管理</h2>
      <p class="page-desc">管理消费分类，支持添加、编辑和删除</p>

      <!-- 一级分类列表 -->
      <van-collapse v-model="activeNames" accordion>
        <van-collapse-item
          v-for="primary in categories"
          :key="primary.id"
          :title="primary.icon + ' ' + primary.name"
          :name="primary.id"
        >
          <div class="secondary-tags">
            <van-tag
              v-for="child in getChildren(primary.id)"
              :key="child.id"
              closeable
              size="medium"
              plain
              type="primary"
              @close="deleteChildCategory(child)"
              @click="showEditDialog(child)"
            >
              {{ child.name }}
            </van-tag>
            <span v-if="getChildren(primary.id).length === 0" class="no-child">暂无小类</span>
          </div>
          <div class="primary-actions">
            <van-button size="small" plain type="primary" @click="showAddChild(primary)">
              + 添加小类
            </van-button>
            <van-button size="small" plain @click="showEditDialog(primary)">
              编辑
            </van-button>
            <van-button
              v-if="!primary.is_preset"
              size="small"
              plain
              type="danger"
              @click="deleteCategory(primary.id)"
            >
              删除
            </van-button>
          </div>
        </van-collapse-item>
      </van-collapse>

      <van-button
        type="primary"
        block
        round
        style="margin-top: 16px;"
        @click="showAddPrimary"
      >
        + 添加大类
      </van-button>
    </div>

    <!-- 编辑/添加弹窗 -->
    <van-dialog
      v-model:show="dialogVisible"
      :title="dialogTitle"
      show-cancel-button
      @confirm="saveCategory"
      :close-on-click-overlay="false"
    >
      <div class="dialog-form">
        <van-field
          v-model="dialogForm.icon"
          label="图标"
          placeholder="例如：🍜"
          maxlength="2"
        />
        <van-field
          v-model="dialogForm.name"
          label="名称"
          placeholder="输入分类名称"
          maxlength="20"
        />
      </div>
    </van-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast, showConfirmDialog } from 'vant'
import { database } from '@/database'

const categories = ref<CategoryRow[]>([])
const allSecondary = ref<CategoryRow[]>([])
const activeNames = ref<number[]>([])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const editingCategory = ref<CategoryRow | null>(null)
const editingParentId = ref<number | null>(null)
const isAddMode = ref(false)

const dialogForm = ref({
  icon: '',
  name: ''
})

async function loadData() {
  const data = await database.getAllCategories()
  categories.value = data.primary
  allSecondary.value = data.secondary
}

function getChildren(parentId: number): CategoryRow[] {
  return allSecondary.value.filter(c => c.parent_id === parentId)
}

async function deleteChildCategory(category: CategoryRow) {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: `确定要删除小类「${category.name}」吗？`
    })
    await database.deleteCategory(category.id)
    showToast('已删除')
    await loadData()
  } catch {
    // 取消
  }
}

function showAddPrimary() {
  isAddMode.value = true
  editingCategory.value = null
  editingParentId.value = null
  dialogTitle.value = '添加大类'
  dialogForm.value = { icon: '📌', name: '' }
  dialogVisible.value = true
}

function showAddChild(primary: CategoryRow) {
  isAddMode.value = true
  editingCategory.value = null
  editingParentId.value = primary.id
  dialogTitle.value = `为「${primary.name}」添加小类`
  dialogForm.value = { icon: '', name: '' }
  dialogVisible.value = true
}

function showEditDialog(category: CategoryRow) {
  isAddMode.value = false
  editingCategory.value = category
  editingParentId.value = category.parent_id
  dialogTitle.value = '编辑分类'
  dialogForm.value = { icon: category.icon, name: category.name }
  dialogVisible.value = true
}

async function saveCategory() {
  if (!dialogForm.value.name.trim()) return

  if (isAddMode.value) {
    await database.addCategory({
      name: dialogForm.value.name.trim(),
      icon: dialogForm.value.icon || '📌',
      parentId: editingParentId.value
    })
    showToast('添加成功')
  } else if (editingCategory.value) {
    await database.updateCategory({
      id: editingCategory.value.id,
      name: dialogForm.value.name.trim(),
      icon: dialogForm.value.icon || editingCategory.value.icon
    })
    showToast('修改成功')
  }
  dialogVisible.value = false
  await loadData()
}

async function deleteCategory(id: number) {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: '确定要删除吗？一级分类会同时删除下属小类'
    })
    try {
      await database.deleteCategory(id)
      showToast('已删除')
      await loadData()
    } catch (e: any) {
      showToast(e.message || '删除失败')
    }
  } catch {
    // 取消
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.settings-page {
  padding: 12px;
}

.page-desc {
  color: #999;
  font-size: 13px;
  margin-bottom: 16px;
}

.secondary-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  padding: 0 4px;
}

.primary-actions {
  display: flex;
  gap: 8px;
}

.no-child {
  color: #ccc;
  font-size: 13px;
  font-style: italic;
}

.dialog-form {
  padding: 16px 0;
}
</style>
