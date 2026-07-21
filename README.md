# jialu记账 🧾

个人日常消费记账工具，支持桌面端（Windows/Mac）和移动端（Android/iOS）。

---

## 📱 功能特性

- **记录花销** — 输入金额、选择分类、选择日期、可选备注文字
- **分类管理** — 两级分类体系（一级大类 + 二级小类），13 大类 75 小类预设，支持自定义扩展
- **查看记录** — 按时间线浏览所有花销记录，支持按月份和分类筛选
- **统计分析** — 饼图展示分类占比、柱状图展示月度趋势、分类明细排行

## 🛠 技术栈

| 维度 | 桌面版 | 移动版 |
|------|--------|--------|
| 框架 | Electron | Capacitor |
| 前端 | Vue 3 (Composition API) | Vue 3 (Composition API) |
| UI 组件库 | Element Plus | Vant 4 |
| 数据库 | SQLite (sql.js) | SQLite (sql.js) |
| 图表 | ECharts | ECharts |
| 状态管理 | Pinia | Pinia |
| 路由 | Vue Router (Hash) | Vue Router (Hash) |

## 📂 目录结构

```
jialu-jizhang/
├── scripts/
│   └── electron-launcher.js       # Electron 启动器
├── src/
│   ├── main/                      # Electron 主进程
│   │   ├── index.ts
│   │   └── database.ts
│   ├── preload/                   # Electron 预加载
│   │   └── index.ts
│   └── renderer/                  # Vue 前端（桌面+移动共享）
│       ├── index.html
│       └── src/
│           ├── main.ts            # 入口
│           ├── App.vue            # 根组件
│           ├── router/index.ts    # 路由
│           ├── database/index.ts  # 移动端数据库服务
│           ├── components/        # 公共组件
│           ├── views/             # 页面视图
│           └── styles/            # 全局样式
├── android/                       # Capacitor Android 项目
├── ios/                           # Capacitor iOS 项目
├── electron.vite.config.ts        # Electron Vite 配置
├── vite.mobile.config.ts          # 移动端 Vite 配置
├── capacitor.config.ts            # Capacitor 配置
├── electron-builder.yml           # Electron 打包配置
├── package.json
└── CLAUDE.md                      # 项目开发文档
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 桌面版开发

```bash
# 启动开发环境
npm run dev

# 编译构建
npm run build

# 打包 Windows 安装包
npm run pack:win
```

### 移动版开发

```bash
# 启动开发服务器（浏览器预览）
npm run mobile:dev

# 构建 Web 资源 + 同步到原生项目
npm run mobile:build
```

### 移动端 APK 打包

```bash
# 1. 构建 Web 资源并同步
npm run mobile:build

# 2. 设置 Java 环境
export JAVA_HOME="/path/to/jdk21"
export ANDROID_HOME="/path/to/Android/Sdk"
export PATH="$JAVA_HOME/bin:$PATH"

# 3. 构建 APK
cd android
./gradlew assembleDebug

# 4. APK 位于: android/app/build/outputs/apk/debug/app-debug.apk
```

> ⚠️ iOS 打包需要 Mac 电脑 + Xcode + 苹果开发者账号（$99/年）

## 📊 预设分类

| 一级分类 | 二级小类 |
|---------|---------|
| 🍜 餐饮 | 早餐、午餐、晚餐、外卖、零食饮料、水果、咖啡奶茶、夜宵、聚餐请客 |
| 🚗 交通 | 公交地铁、打车、网约车、加油充电、停车费、火车飞机、共享单车 |
| 🛒 购物 | 衣服鞋包、日用品、数码产品、家居用品、美妆护肤、超市便利、网购、烟酒茶叶 |
| 🏠 住房 | 房租、房贷、水电燃气、物业费、维修保养、网费宽带、取暖费 |
| 🎮 娱乐 | 电影、游戏、旅游度假、运动健身、书籍、KTV唱歌、会员订阅 |
| 💊 医疗健康 | 门诊挂号、药品、体检、住院、牙科、保健品 |
| 📚 教育学习 | 培训课程、书本资料、文具、考试报名、学费 |
| 🎁 人情往来 | 红包礼金、请客送礼、孝敬父母、约会恋爱、份子钱 |
| 📱 通讯网络 | 手机话费、宽带、快递物流 |
| 💰 金融理财 | 保险、手续费/利息、投资亏损、贷款还款 |
| 🔧 生活服务 | 美容美发、家政保洁、维修服务、快递跑腿、证件办理 |
| 🐱 宠物 | 宠物粮、宠物医疗、宠物用品、美容洗护 |
| 📌 其他 | 备用杂项、捐款公益 |

## 📄 License

MIT
