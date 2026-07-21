import { resolve } from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  root: resolve('src/renderer'),
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve('src/renderer/src')
    }
  },
  base: './',
  build: {
    outDir: '../../out/renderer',
    emptyOutDir: true
  },
  optimizeDeps: {
    exclude: ['sql.js']
  }
})
