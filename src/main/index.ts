import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { initDatabase, queryAll, queryOne, execute } from './database'

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    minWidth: 900,
    minHeight: 600,
    show: false,
    title: 'jialu记账',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

async function registerIpcHandlers(): Promise<void> {
  // ========== 分类管理 ==========

  ipcMain.handle('categories:getAll', () => {
    const primary = queryAll('SELECT * FROM categories WHERE parent_id IS NULL ORDER BY sort_order')
    const secondary = queryAll('SELECT * FROM categories WHERE parent_id IS NOT NULL ORDER BY sort_order')
    return { primary, secondary }
  })

  ipcMain.handle('categories:getPrimary', () => {
    return queryAll('SELECT * FROM categories WHERE parent_id IS NULL ORDER BY sort_order')
  })

  ipcMain.handle('categories:getSecondary', (_event, parentId: number) => {
    return queryAll('SELECT * FROM categories WHERE parent_id = ? ORDER BY sort_order', [parentId])
  })

  ipcMain.handle('categories:add', (_event, data: { name: string; icon: string; parentId: number | null }) => {
    const maxSort = queryOne(
      'SELECT MAX(sort_order) as maxSort FROM categories WHERE parent_id IS ?',
      [data.parentId ?? null]
    )
    const sortOrder = ((maxSort?.maxSort as number) ?? 0) + 1
    const lastId = execute(
      'INSERT INTO categories (name, icon, parent_id, sort_order) VALUES (?, ?, ?, ?)',
      [data.name, data.icon, data.parentId ?? null, sortOrder]
    )
    return lastId
  })

  ipcMain.handle('categories:update', (_event, data: { id: number; name: string; icon: string }) => {
    execute('UPDATE categories SET name = ?, icon = ? WHERE id = ?', [data.name, data.icon, data.id])
    return true
  })

  ipcMain.handle('categories:delete', (_event, id: number) => {
    const category = queryOne('SELECT * FROM categories WHERE id = ?', [id])
    if (!category) return false
    if (category.parent_id === null) {
      execute('DELETE FROM categories WHERE parent_id = ?', [id])
    }
    execute('DELETE FROM categories WHERE id = ?', [id])
    return true
  })

  // ========== 花销管理 ==========

  ipcMain.handle('expenses:add', (_event, data: { amount: number; categoryId: number; date: string; note?: string }) => {
    const lastId = execute(
      'INSERT INTO expenses (amount, category_id, date, note, created_at) VALUES (?, ?, ?, ?, ?)',
      [data.amount, data.categoryId, data.date, data.note || '', new Date().toISOString()]
    )
    return lastId
  })

  ipcMain.handle('expenses:getList', (_event, filters?: { startDate?: string; endDate?: string; categoryId?: number; page?: number; pageSize?: number }) => {
    let sql = `
      SELECT e.*, c.name as category_name, c.icon as category_icon, pc.name as primary_category_name, pc.icon as primary_category_icon, pc.id as primary_category_id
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
    sql += ` LIMIT ? OFFSET ?`
    params.push(pageSize, (page - 1) * pageSize)

    return queryAll(sql, params)
  })

  ipcMain.handle('expenses:getTodayTotal', () => {
    const today = new Date().toISOString().split('T')[0]
    const result = queryOne('SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date = ?', [today])
    return (result?.total as number) ?? 0
  })

  ipcMain.handle('expenses:getTodayList', () => {
    const today = new Date().toISOString().split('T')[0]
    return queryAll(`
      SELECT e.*, c.name as category_name, c.icon as category_icon, pc.name as primary_category_name, pc.icon as primary_category_icon
      FROM expenses e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN categories pc ON c.parent_id = pc.id
      WHERE e.date = ?
      ORDER BY e.created_at DESC
    `, [today])
  })

  ipcMain.handle('expenses:getStatsByPrimaryCategory', (_event, startDate: string, endDate: string) => {
    return queryAll(`
      SELECT pc.id, pc.name, pc.icon, COALESCE(SUM(e.amount), 0) as total
      FROM categories pc
      LEFT JOIN categories sc ON sc.parent_id = pc.id
      LEFT JOIN expenses e ON e.category_id = sc.id AND e.date >= ? AND e.date <= ?
      WHERE pc.parent_id IS NULL
      GROUP BY pc.id
      ORDER BY total DESC
    `, [startDate, endDate])
  })

  ipcMain.handle('expenses:getStatsByMonth', (_event, startDate: string, endDate: string) => {
    return queryAll(`
      SELECT substr(e.date, 1, 7) as month, COALESCE(SUM(e.amount), 0) as total
      FROM expenses e
      WHERE e.date >= ? AND e.date <= ?
      GROUP BY month
      ORDER BY month
    `, [startDate, endDate])
  })

  ipcMain.handle('expenses:delete', (_event, id: number) => {
    execute('DELETE FROM expenses WHERE id = ?', [id])
    return true
  })
}

// ===== 启动入口 =====

app.whenReady().then(async () => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.jialu.jizhang')
  }

  await initDatabase()
  await registerIpcHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
