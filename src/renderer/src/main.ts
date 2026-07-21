import { createApp } from 'vue'
import { createPinia } from 'pinia'

// Vant 移动端组件库
import 'vant/lib/index.css'

// 全局注册所有使用的 Vant 组件
import {
  Tabbar,
  TabbarItem,
  Form,
  Field,
  Button,
  Cell,
  Empty,
  Popup,
  DatePicker,
  Picker,
  Tabs,
  Tab,
  Collapse,
  CollapseItem,
  Tag,
  Dialog,
  PullRefresh,
  showToast,
  showConfirmDialog
} from 'vant'

import App from './App.vue'
import router from './router'
import './styles/global.css'

const app = createApp(App)

// 注册 Vant 组件
app.use(Tabbar)
app.use(TabbarItem)
app.use(Form)
app.use(Field)
app.use(Button)
app.use(Cell)
app.use(Empty)
app.use(Popup)
app.use(DatePicker)
app.use(Picker)
app.use(Tabs)
app.use(Tab)
app.use(Collapse)
app.use(CollapseItem)
app.use(Tag)
app.use(Dialog)
app.use(PullRefresh)

// 全局挂载 Vant 工具函数
app.config.globalProperties.$toast = showToast
app.config.globalProperties.$dialog = showConfirmDialog

app.use(createPinia())
app.use(router)
app.mount('#app')
