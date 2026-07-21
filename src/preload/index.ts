import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// 自定义 API 类型定义
export interface CategoryRow {
  id: number
  name: string
  icon: string
  parent_id: number | null
  sort_order: number
  is_preset: number
}

export interface ExpenseRow {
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

export interface StatsByCategory {
  id: number
  name: string
  icon: string
  total: number
}

export interface StatsByMonth {
  month: string
  total: number
}

// 暴露给前端的安全 API
const api = {
  // 分类相关
  getAllCategories: (): Promise<{ primary: CategoryRow[]; secondary: CategoryRow[] }> =>
    ipcRenderer.invoke('categories:getAll'),
  getPrimaryCategories: (): Promise<CategoryRow[]> =>
    ipcRenderer.invoke('categories:getPrimary'),
  getSecondaryCategories: (parentId: number): Promise<CategoryRow[]> =>
    ipcRenderer.invoke('categories:getSecondary', parentId),
  addCategory: (data: { name: string; icon: string; parentId: number | null }): Promise<number> =>
    ipcRenderer.invoke('categories:add', data),
  updateCategory: (data: { id: number; name: string; icon: string }): Promise<boolean> =>
    ipcRenderer.invoke('categories:update', data),
  deleteCategory: (id: number): Promise<boolean> =>
    ipcRenderer.invoke('categories:delete', id),

  // 花销相关
  addExpense: (data: { amount: number; categoryId: number; date: string; note?: string }): Promise<number> =>
    ipcRenderer.invoke('expenses:add', data),
  getExpenseList: (filters?: { startDate?: string; endDate?: string; categoryId?: number; page?: number; pageSize?: number }): Promise<ExpenseRow[]> =>
    ipcRenderer.invoke('expenses:getList', filters),
  getTodayTotal: (): Promise<number> =>
    ipcRenderer.invoke('expenses:getTodayTotal'),
  getTodayList: (): Promise<ExpenseRow[]> =>
    ipcRenderer.invoke('expenses:getTodayList'),
  getStatsByPrimaryCategory: (startDate: string, endDate: string): Promise<StatsByCategory[]> =>
    ipcRenderer.invoke('expenses:getStatsByPrimaryCategory', startDate, endDate),
  getStatsByMonth: (startDate: string, endDate: string): Promise<StatsByMonth[]> =>
    ipcRenderer.invoke('expenses:getStatsByMonth', startDate, endDate),
  deleteExpense: (id: number): Promise<boolean> =>
    ipcRenderer.invoke('expenses:delete', id)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
