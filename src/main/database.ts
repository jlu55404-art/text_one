import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
import { app } from 'electron'
import { join } from 'path'
import * as fs from 'fs'

let db: SqlJsDatabase
let dbPath: string

// 预设分类数据
const DEFAULT_CATEGORIES = [
  { name: '餐饮', icon: '🍜', children: ['早午晚餐', '外卖', '零食饮料', '水果', '聚餐请客'] },
  { name: '交通', icon: '🚗', children: ['公交地铁', '打车', '加油充电', '停车费', '火车飞机'] },
  { name: '购物', icon: '🛒', children: ['衣服鞋包', '日用品', '数码产品', '家居用品', '美妆护肤'] },
  { name: '住房', icon: '🏠', children: ['房租', '房贷', '水电燃气', '物业费', '维修保养'] },
  { name: '娱乐', icon: '🎮', children: ['电影', '游戏', '旅游度假', '运动健身', '书籍'] },
  { name: '医疗健康', icon: '💊', children: ['门诊挂号', '药品', '体检', '住院', '牙科'] },
  { name: '教育学习', icon: '📚', children: ['培训课程', '书本资料', '文具', '考试报名', '学费'] },
  { name: '人情往来', icon: '🎁', children: ['红包礼金', '请客送礼', '孝敬父母', '约会恋爱'] },
  { name: '通讯网络', icon: '📱', children: ['手机话费', '宽带', '快递物流'] },
  { name: '金融理财', icon: '💰', children: ['保险', '手续费/利息', '投资亏损'] },
  { name: '其他', icon: '📌', children: ['备用杂项'] }
]

function saveToFile(): void {
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(dbPath, buffer)
}

export async function initDatabase(): Promise<void> {
  dbPath = join(app.getPath('userData'), 'jialu-data.db')
  const SQL = await initSqlJs()

  // 尝试从文件加载已有数据库
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath)
    db = new SQL.Database(fileBuffer)
  } else {
    db = new SQL.Database()
  }

  // 启用 WAL 模式
  db.run('PRAGMA journal_mode=WAL')

  // 创建分类表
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

  // 创建花销记录表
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
  if (count === 0) {
    seedCategories()
  }

  saveToFile()
}

function seedCategories(): void {
  DEFAULT_CATEGORIES.forEach((primary, pIndex) => {
    db.run('INSERT INTO categories (name, icon, parent_id, sort_order, is_preset) VALUES (?, ?, ?, ?, 1)',
      [primary.name, primary.icon, null, pIndex + 1])
    // 获取刚插入的 primary id (lastInsertRowid)
    const idResult = db.exec('SELECT last_insert_rowid()')
    const parentId = idResult[0]?.values[0]?.[0] as number
    primary.children.forEach((childName, cIndex) => {
      db.run('INSERT INTO categories (name, icon, parent_id, sort_order, is_preset) VALUES (?, ?, ?, ?, 1)',
        [childName, '', parentId, cIndex + 1])
    })
  })
}

export function getDatabase(): SqlJsDatabase {
  return db
}

export { saveToFile }

// ====== 数据库操作辅助函数 ======

/** 执行查询，返回对象数组 */
export function queryAll(sql: string, params: (string | number | null)[] = []): Record<string, unknown>[] {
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

/** 执行查询，返回第一个对象 */
export function queryOne(sql: string, params: (string | number | null)[] = []): Record<string, unknown> | null {
  const results = queryAll(sql, params)
  return results.length > 0 ? results[0] : null
}

/** 执行写操作（INSERT/UPDATE/DELETE），会自动保存 */
export function execute(sql: string, params: (string | number | null)[] = []): number {
  db.run(sql, params)
  // 获取 lastInsertRowid
  const idResult = db.exec('SELECT last_insert_rowid()')
  const lastId = idResult[0]?.values[0]?.[0] as number | undefined
  saveToFile()
  return lastId ?? 0
}
