/**
 * Electron 启动器 —— 清除 ELECTRON_RUN_AS_NODE 环境变量后启动 electron-vite
 *
 * 背景：某些运行环境（如 Claude Code CLI）会设置 ELECTRON_RUN_AS_NODE=1，
 * 导致 Electron 以纯 Node.js 模式运行，require('electron') 返回文件路径字符串
 * 而非 Electron API 对象，造成 electron.app 为 undefined 的异常。
 */
const { spawn } = require('child_process')
const path = require('path')

// 清除问题环境变量
delete process.env.ELECTRON_RUN_AS_NODE

const cmd = process.argv[2]
const args = process.argv.slice(3)

// 找到 electron-vite 的可执行文件
const electronVitePath = path.join(__dirname, '..', 'node_modules', '.bin', 'electron-vite')

// 构建安全的命令行字符串（Windows 上 .cmd 文件需要 shell: true）
const cmdExt = process.platform === 'win32' ? '.cmd' : ''
const shellCmd = `"${electronVitePath}${cmdExt}" ${cmd} ${args.join(' ')}`

const child = spawn(shellCmd, [], {
  stdio: 'inherit',
  env: process.env,
  shell: true
})

child.on('close', (code) => {
  process.exit(code)
})
