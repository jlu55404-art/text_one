import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.jialu.jizhang',
  appName: 'jialu记账',
  webDir: 'out/renderer',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    // Capacitor 插件配置
  }
}

export default config
