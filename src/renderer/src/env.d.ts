/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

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

interface Window {
  api: {
    getAllCategories: () => Promise<{ primary: CategoryRow[]; secondary: CategoryRow[] }>
    getPrimaryCategories: () => Promise<CategoryRow[]>
    getSecondaryCategories: (parentId: number) => Promise<CategoryRow[]>
    addCategory: (data: { name: string; icon: string; parentId: number | null }) => Promise<number>
    updateCategory: (data: { id: number; name: string; icon: string }) => Promise<boolean>
    deleteCategory: (id: number) => Promise<boolean>
    addExpense: (data: { amount: number; categoryId: number; date: string; note?: string }) => Promise<number>
    getExpenseList: (filters?: { startDate?: string; endDate?: string; categoryId?: number; page?: number; pageSize?: number }) => Promise<ExpenseRow[]>
    getTodayTotal: () => Promise<number>
    getTodayList: () => Promise<ExpenseRow[]>
    getStatsByPrimaryCategory: (startDate: string, endDate: string) => Promise<StatsByCategory[]>
    getStatsByMonth: (startDate: string, endDate: string) => Promise<StatsByMonth[]>
    deleteExpense: (id: number) => Promise<boolean>
  }
}
