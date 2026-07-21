<template>
  <div class="settings-page">
    <div class="page-card">
      <h2 class="page-title">⚙️ 分类管理</h2>
      <p class="page-desc">管理消费分类，支持添加、编辑和删除自定义分类。</p>

      <!-- 一级分类列表 -->
      <div v-for="primary in categories" :key="primary.id" class="primary-group">
        <div class="primary-header">
          <span class="primary-icon">{{ primary.icon }}</span>
          <span class="primary-name">{{ primary.name }}</span>
          <el-button size="small" type="primary" text @click="showAddChild(primary)">
            + 添加小类
          </el-button>
          <el-button size="small" text @click="showEditDialog(primary)">
            编辑
          </el-button>
          <el-button
            v-if="!primary.is_preset"
            size="small"
            type="danger"
            text
            @click="deleteCategory(primary.id)"
          >
            删除
          </el-button>
        </div>
        <div class="secondary-list">
          <span v-for="child in getChildren(primary.id)" :key="child.id" class="secondary-tag">
            {{ child.name }}
            <el-button size="small" text class="tag-edit-btn" @click="showEditDialog(child, primary.id)">
              ✎
            </el-button>
            <el-button
              v-if="!child.is_preset"
              size="small"
              text
              class="tag-del-btn"
              @click="deleteCategory(child.id)"
            >
              ✕
            </el-button>
          </span>
          <span v-if="getChildren(primary.id).length === 0" class="no-child">暂无小类</span>
        </div>
      </div>

      <!-- 添加一级分类 -->
      <el-button type="primary" style="margin-top: 16px;" @click="showAddPrimary">
        + 添加大类
      </el-button>
    </div>

    <!-- 编辑/添加对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="420px"
      :close-on-click-modal="false"
    >
      <el-form label-position="top">
        <el-form-item label="图标（emoji）">
          <el-input v-model="dialogForm.icon" placeholder="例如：🍜" maxlength="2" style="width: 120px;" />
        </el-form-item>
        <el-form-item label="分类名称">
          <el-input v-model="dialogForm.name" placeholder="输入分类名称" maxlength="20" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCategory" :disabled="!dialogForm.name.trim()">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface CategoryWithChildren extends CategoryRow {
  children?: CategoryRow[]
}

const categories = ref<CategoryRow[]>([])
const allSecondary = ref<CategoryRow[]>([])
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
  const data = await window.api.getAllCategories()
  categories.value = data.primary
  allSecondary.value = data.secondary
}

function getChildren(parentId: number): CategoryRow[] {
  return allSecondary.value.filter(c => c.parent_id === parentId)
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

function showEditDialog(category: CategoryRow, parentId?: number) {
  isAddMode.value = false
  editingCategory.value = category
  editingParentId.value = parentId ?? category.parent_id
  dialogTitle.value = '编辑分类'
  dialogForm.value = { icon: category.icon, name: category.name }
  dialogVisible.value = true
}

async function saveCategory() {
  if (isAddMode.value) {
    await window.api.addCategory({
      name: dialogForm.value.name.trim(),
      icon: dialogForm.value.icon || '📌',
      parentId: editingParentId.value
    })
    ElMessage.success('添加成功')
  } else if (editingCategory.value) {
    await window.api.updateCategory({
      id: editingCategory.value.id,
      name: dialogForm.value.name.trim(),
      icon: dialogForm.value.icon || editingCategory.value.icon
    })
    ElMessage.success('修改成功')
  }
  dialogVisible.value = false
  await loadData()
}

async function deleteCategory(id: number) {
  try {
    await ElMessageBox.confirm('确定要删除这个分类吗？（一级分类会同时删除其下的所有小类）', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await window.api.deleteCategory(id)
    ElMessage.success('已删除')
    await loadData()
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.settings-page {
  max-width: 800px;
  margin: 0 auto;
}

.page-desc {
  color: #999;
  font-size: 13px;
  margin-bottom: 24px;
}

.primary-group {
  margin-bottom: 20px;
  padding: 16px;
  background: #fafafa;
  border-radius: 10px;
}

.primary-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.primary-icon {
  font-size: 22px;
}

.primary-name {
  font-weight: 600;
  font-size: 15px;
  flex: 1;
}

.secondary-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-left: 32px;
}

.secondary-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: #fff;
  border-radius: 6px;
  font-size: 13px;
  border: 1px solid #e8e8e8;
}

.tag-edit-btn {
  padding: 0 2px;
  height: auto;
  font-size: 12px;
  color: #999;
}

.tag-del-btn {
  padding: 0 2px;
  height: auto;
  font-size: 12px;
  color: #e74c3c;
}

.no-child {
  color: #ccc;
  font-size: 13px;
  font-style: italic;
}
</style>
