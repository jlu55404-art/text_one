/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

// 全局类型定义（供所有 .vue 文件使用，无需导入）
interface CategoryRow {
  id: number
  name: string
  icon: string
  parent_id: number | null
  sort_order: number
  is_preset: number
}

interface ExpenseRow {
  id: number
  amount: number
  category_id: number
  date: string
  note: string
  created_at: string
  category_name?: string
  category_icon?: string
  primary_category_name?: string
  primary_category_icon?: string
  primary_category_id?: number
}

interface StatsByCategory {
  id: number
  name: string
  icon: string
  total: number
}

interface StatsByMonth {
  month: string
  total: number
}
