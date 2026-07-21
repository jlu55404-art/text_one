/**
 * jialu记账 — 移动端数据库服务
 *
 * 使用 sql.js 在浏览器/WebView 中直接运行 SQLite。
 * 数据持久化到 localStorage，避免依赖 Electron IPC。
 */
import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
// 直接导入 WASM 文件 URL，确保 Vite 正确处理路径
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url'

// ====== 类型定义 ======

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

// ====== 预设分类 ======

const DEFAULT_CATEGORIES = [
  { name: '餐饮', icon: '🍜', children: ['早餐', '午餐', '晚餐', '外卖', '零食饮料', '水果', '咖啡奶茶', '夜宵', '聚餐请客'] },
  { name: '交通', icon: '🚗', children: ['公交地铁', '打车', '网约车', '加油充电', '停车费', '火车飞机', '共享单车'] },
  { name: '购物', icon: '🛒', children: ['衣服鞋包', '日用品', '数码产品', '家居用品', '美妆护肤', '超市便利', '网购', '烟酒茶叶'] },
  { name: '住房', icon: '🏠', children: ['房租', '房贷', '水电燃气', '物业费', '维修保养', '网费宽带', '取暖费'] },
  { name: '娱乐', icon: '🎮', children: ['电影', '游戏', '旅游度假', '运动健身', '书籍', 'KTV唱歌', '会员订阅'] },
  { name: '医疗健康', icon: '💊', children: ['门诊挂号', '药品', '体检', '住院', '牙科', '保健品'] },
  { name: '教育学习', icon: '📚', children: ['培训课程', '书本资料', '文具', '考试报名', '学费'] },
  { name: '人情往来', icon: '🎁', children: ['红包礼金', '请客送礼', '孝敬父母', '约会恋爱', '份子钱'] },
  { name: '通讯网络', icon: '📱', children: ['手机话费', '宽带', '快递物流'] },
  { name: '金融理财', icon: '💰', children: ['保险', '手续费/利息', '投资亏损', '贷款还款'] },
  { name: '生活服务', icon: '🔧', children: ['美容美发', '家政保洁', '维修服务', '快递跑腿', '证件办理'] },
  { name: '宠物', icon: '🐱', children: ['宠物粮', '宠物医疗', '宠物用品', '美容洗护'] },
  { name: '其他', icon: '📌', children: ['备用杂项', '捐款公益'] }
]

// ====== 数据库实例 ======

let db: SqlJsDatabase

/** 将数据库序列化到 localStorage */
function saveToLocal(): void {
  try {
    const data = db.export()
    const arr = Array.from(data)
    const json = JSON.stringify(arr)
    localStorage.setItem('jialu-db', json)
  } catch (e) {
    console.error('数据库保存失败，存储空间可能已满', e)
    // 尝试清理旧数据后重试一次
    try {
      localStorage.removeItem('jialu-db-backup')
      const data = db.export()
      const arr = Array.from(data)
      localStorage.setItem('jialu-db-backup', JSON.stringify(arr))
    } catch {
      console.error('备用存储也失败')
    }
  }
}

/** 从 localStorage 恢复数据库 */
function loadFromLocal(): Uint8Array | null {
  const json = localStorage.getItem('jialu-db')
  if (!json) return null
  try {
    const arr = JSON.parse(json) as number[]
    return new Uint8Array(arr)
  } catch {
    localStorage.removeItem('jialu-db')
    return null
  }
}

// ====== 初始化 ======

let initPromise: Promise<void> | null = null

export async function initDatabase(): Promise<void> {
  if (initPromise) return initPromise

  initPromise = (async () => {
    // Vite 生产构建会把 WASM 内嵌为 base64，无需 locateFile
    const SQL = await initSqlJs({ locateFile: () => sqlWasmUrl })
    console.log('[DB] sql.js 初始化成功')

    const savedData = loadFromLocal()

    if (savedData) {
      db = new SQL.Database(savedData)
      console.log('[DB] 从 localStorage 恢复数据')
    } else {
      db = new SQL.Database()
      console.log('[DB] 创建新数据库')
    }

    // 创建表
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon TEXT NOT NULL DEFAULT '📌',
        parent_id INTEGER DEFAULT NULL,
        sort_order INTEGER DEFAULT 0,
        is_preset INTEGER DEFAULT 0,
        FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
      )
    `)

    db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        note TEXT DEFAULT '',
        created_at TEXT NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id)
      )
    `)

    // 检查是否需要初始化预设分类
    const countResult = db.exec('SELECT COUNT(*) as count FROM categories')
    const count = countResult[0]?.values[0]?.[0] ?? 0
    console.log('[DB] 分类数量:', count)
    if (count === 0) {
      seedCategories()
      console.log('[DB] 预设分类已初始化')
    }

    saveToLocal()
    console.log('[DB] 数据库就绪')
  })().catch((err) => {
    console.error('[DB] 初始化失败:', err)
    initPromise = null  // 允许重试
    throw err
  })

  return initPromise
}

function seedCategories(): void {
  DEFAULT_CATEGORIES.forEach((primary, pIndex) => {
    db.run(
      'INSERT INTO categories (name, icon, parent_id, sort_order, is_preset) VALUES (?, ?, ?, ?, 1)',
      [primary.name, primary.icon, null, pIndex + 1]
    )
    const idResult = db.exec('SELECT last_insert_rowid()')
    const parentId = idResult[0]?.values[0]?.[0] as number
    primary.children.forEach((childName, cIndex) => {
      db.run(
        'INSERT INTO categories (name, icon, parent_id, sort_order, is_preset) VALUES (?, ?, ?, ?, 1)',
        [childName, '', parentId, cIndex + 1]
      )
    })
  })
}

// ====== 数据库操作辅助函数 ======

function queryAll(sql: string, params: (string | number | null)[] = []): Record<string, unknown>[] {
  const stmt = db.prepare(sql)
  if (params.length > 0) {
    stmt.bind(params)
  }
  const results: Record<string, unknown>[] = []
  while (stmt.step()) {
    results.push(stmt.getAsObject() as Record<string, unknown>)
  }
  stmt.free()
  return results
}

function queryOne(sql: string, params: (string | number | null)[] = []): Record<string, unknown> | null {
  const results = queryAll(sql, params)
  return results.length > 0 ? results[0] : null
}

function execute(sql: string, params: (string | number | null)[] = []): number {
  db.run(sql, params)
  const idResult = db.exec('SELECT last_insert_rowid()')
  const lastId = idResult[0]?.values[0]?.[0] as number | undefined
  saveToLocal()
  return lastId ?? 0
}

// ====== 公开 API（与 Electron IPC 接口一致） ======

export const database = {
  // --- 分类 ---

  async getAllCategories(): Promise<{ primary: CategoryRow[]; secondary: CategoryRow[] }> {
    await initDatabase()
    const primary = queryAll('SELECT * FROM categories WHERE parent_id IS NULL ORDER BY sort_order') as CategoryRow[]
    const secondary = queryAll('SELECT * FROM categories WHERE parent_id IS NOT NULL ORDER BY sort_order') as CategoryRow[]
    return { primary, secondary }
  },

  async getPrimaryCategories(): Promise<CategoryRow[]> {
    await initDatabase()
    return queryAll('SELECT * FROM categories WHERE parent_id IS NULL ORDER BY sort_order') as CategoryRow[]
  },

  async getSecondaryCategories(parentId: number): Promise<CategoryRow[]> {
    await initDatabase()
    return queryAll('SELECT * FROM categories WHERE parent_id = ? ORDER BY sort_order', [parentId]) as CategoryRow[]
  },

  async addCategory(data: { name: string; icon: string; parentId: number | null }): Promise<number> {
    await initDatabase()
    const maxSort = queryOne(
      'SELECT MAX(sort_order) as maxSort FROM categories WHERE parent_id IS ?',
      [data.parentId ?? null]
    )
    const sortOrder = ((maxSort?.maxSort as number) ?? 0) + 1
    return execute(
      'INSERT INTO categories (name, icon, parent_id, sort_order) VALUES (?, ?, ?, ?)',
      [data.name, data.icon, data.parentId ?? null, sortOrder]
    )
  },

  async updateCategory(data: { id: number; name: string; icon: string }): Promise<boolean> {
    await initDatabase()
    execute('UPDATE categories SET name = ?, icon = ? WHERE id = ?', [data.name, data.icon, data.id])
    return true
  },

  async deleteCategory(id: number): Promise<boolean> {
    await initDatabase()
    const category = queryOne('SELECT * FROM categories WHERE id = ?', [id])
    if (!category) return false

    // 检查是否有关联的账单记录
    const idsToCheck: number[] = [id]
    if (category.parent_id === null) {
      // 一级分类：收集所有下属二级分类
      const children = queryAll('SELECT id FROM categories WHERE parent_id = ?', [id])
      children.forEach(c => idsToCheck.push(c.id as number))
      // 先删二级分类
      execute('DELETE FROM categories WHERE parent_id = ?', [id])
    }

    // 检查是否有账单引用了这些分类
    const placeholders = idsToCheck.map(() => '?').join(',')
    const hasExpenses = queryOne(
      `SELECT COUNT(*) as count FROM expenses WHERE category_id IN (${placeholders})`,
      idsToCheck
    )
    if ((hasExpenses?.count as number) > 0) {
      // 有账单引用的分类不允许删除，需要先回滚
      // 重新插入已删除的二级分类（如果有的话）
      throw new Error('该分类下有账单记录，无法删除。请先删除相关账单。')
    }

    execute('DELETE FROM categories WHERE id = ?', [id])
    return true
  },

  // --- 花销 ---

  async addExpense(data: { amount: number; categoryId: number; date: string; note?: string }): Promise<number> {
    await initDatabase()
    return execute(
      'INSERT INTO expenses (amount, category_id, date, note, created_at) VALUES (?, ?, ?, ?, ?)',
      [data.amount, data.categoryId, data.date, data.note || '', new Date().toISOString()]
    )
  },

  async getExpenseList(filters?: {
    startDate?: string
    endDate?: string
    categoryId?: number
    page?: number
    pageSize?: number
  }): Promise<ExpenseRow[]> {
    await initDatabase()
    let sql = `
      SELECT e.*, c.name as category_name, c.icon as category_icon,
             pc.name as primary_category_name, pc.icon as primary_category_icon, pc.id as primary_category_id
      FROM expenses e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN categories pc ON c.parent_id = pc.id
      WHERE 1=1
    `
    const params: (string | number)[] = []

    if (filters?.startDate) {
      sql += ' AND e.date >= ?'
      params.push(filters.startDate)
    }
    if (filters?.endDate) {
      sql += ' AND e.date <= ?'
      params.push(filters.endDate)
    }
    if (filters?.categoryId) {
      sql += ' AND (e.category_id = ? OR c.parent_id = ?)'
      params.push(filters.categoryId, filters.categoryId)
    }

    sql += ' ORDER BY e.date DESC, e.created_at DESC'

    const page = filters?.page ?? 1
    const pageSize = filters?.pageSize ?? 50
    sql += ' LIMIT ? OFFSET ?'
    params.push(pageSize, (page - 1) * pageSize)

    return queryAll(sql, params) as ExpenseRow[]
  },

  async getTodayTotal(): Promise<number> {
    await initDatabase()
    const today = new Date().toISOString().split('T')[0]
    const result = queryOne('SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date = ?', [today])
    return (result?.total as number) ?? 0
  },

  async getTodayList(): Promise<ExpenseRow[]> {
    await initDatabase()
    const today = new Date().toISOString().split('T')[0]
    return queryAll(
      `SELECT e.*, c.name as category_name, c.icon as category_icon,
              pc.name as primary_category_name, pc.icon as primary_category_icon
       FROM expenses e
       LEFT JOIN categories c ON e.category_id = c.id
       LEFT JOIN categories pc ON c.parent_id = pc.id
       WHERE e.date = ?
       ORDER BY e.created_at DESC`,
      [today]
    ) as ExpenseRow[]
  },

  async getStatsByPrimaryCategory(startDate: string, endDate: string): Promise<StatsByCategory[]> {
    await initDatabase()
    return queryAll(
      `SELECT pc.id, pc.name, pc.icon, COALESCE(SUM(e.amount), 0) as total
       FROM categories pc
       LEFT JOIN categories sc ON sc.parent_id = pc.id
       LEFT JOIN expenses e ON e.category_id = sc.id AND e.date >= ? AND e.date <= ?
       WHERE pc.parent_id IS NULL
       GROUP BY pc.id
       ORDER BY total DESC`,
      [startDate, endDate]
    ) as StatsByCategory[]
  },

  async getStatsByMonth(startDate: string, endDate: string): Promise<StatsByMonth[]> {
    await initDatabase()
    return queryAll(
      `SELECT substr(e.date, 1, 7) as month, COALESCE(SUM(e.amount), 0) as total
       FROM expenses e
       WHERE e.date >= ? AND e.date <= ?
       GROUP BY month
       ORDER BY month`,
      [startDate, endDate]
    ) as StatsByMonth[]
  },

  async deleteExpense(id: number): Promise<boolean> {
    await initDatabase()
    execute('DELETE FROM expenses WHERE id = ?', [id])
    return true
  }
}
