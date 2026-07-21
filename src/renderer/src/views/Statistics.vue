<template>
  <div class="statistics-page">
    <div class="page-card">
      <h2 class="page-title">📈 统计分析</h2>

      <!-- 时间范围选择 -->
      <van-tabs v-model:active="timeRange" @change="onTimeRangeChange" type="card" shrink>
        <van-tab name="thisMonth" title="本月" />
        <van-tab name="lastMonth" title="上月" />
        <van-tab name="last3Months" title="近3月" />
      </van-tabs>

      <div v-if="!hasData" class="empty-tip">
        <van-empty description="当前时间范围内还没有消费数据" />
      </div>

      <template v-else>
        <!-- 饼图 -->
        <div class="chart-section">
          <h3 class="chart-title">消费分类占比</h3>
          <div ref="pieChartRef" class="chart-container"></div>
        </div>

        <!-- 柱状图 -->
        <div class="chart-section">
          <h3 class="chart-title">月度消费趋势</h3>
          <div ref="barChartRef" class="chart-container"></div>
        </div>

        <!-- 分类明细 -->
        <div class="category-detail">
          <h3 class="chart-title">分类明细</h3>
          <div v-for="(item, index) in statsByCategory" :key="item.id" class="detail-row">
            <span class="detail-rank">{{ index + 1 }}</span>
            <span class="detail-icon">{{ item.icon }}</span>
            <span class="detail-name">{{ item.name }}</span>
            <div class="detail-bar-wrapper">
              <div
                class="detail-bar"
                :style="{ width: getPercent(item.total) + '%', backgroundColor: colors[index % colors.length] }"
              ></div>
            </div>
            <span class="detail-amount">¥{{ item.total.toFixed(2) }}</span>
            <span class="detail-percent">{{ getPercent(item.total) }}%</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { database } from '@/database'

const statsByCategory = ref<StatsByCategory[]>([])
const statsByMonth = ref<StatsByMonth[]>([])
const timeRange = ref('thisMonth')
const hasData = ref(false)

const pieChartRef = ref<HTMLDivElement>()
const barChartRef = ref<HTMLDivElement>()
let pieChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null

const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272']

function getDateRange(): { start: string; end: string } {
  const now = new Date()
  const today = now.toISOString().split('T')[0]
  let start: string

  switch (timeRange.value) {
    case 'thisMonth': {
      const y = now.getFullYear()
      const m = String(now.getMonth() + 1).padStart(2, '0')
      start = `${y}-${m}-01`
      break
    }
    case 'lastMonth': {
      const d = new Date(now.getFullYear(), now.getMonth(), 0)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const lastDay = d.getDate()
      start = `${y}-${m}-01`
      const end = `${y}-${m}-${String(lastDay).padStart(2, '0')}`
      return { start, end }
    }
    case 'last3Months': {
      const d = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
      break
    }
    default:
      start = today
  }
  return { start, end: today }
}

async function loadStats() {
  const { start, end } = getDateRange()
  statsByCategory.value = await database.getStatsByPrimaryCategory(start, end)
  statsByMonth.value = await database.getStatsByMonth(start, end)
  hasData.value = statsByCategory.value.some(c => c.total > 0)

  await nextTick()
  renderPieChart()
  renderBarChart()
}

function getPercent(total: number): string {
  const sum = statsByCategory.value.reduce((s, c) => s + c.total, 0)
  if (sum === 0) return '0'
  return ((total / sum) * 100).toFixed(1)
}

function renderPieChart() {
  if (!pieChartRef.value) return
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }

  const data = statsByCategory.value
    .filter(c => c.total > 0)
    .map((c, i) => ({
      name: c.name,
      value: c.total,
      itemStyle: { color: colors[i % colors.length] }
    }))

  pieChart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: (p: { name: string; value: number; percent: number }) =>
        `${p.name}: ¥${p.value.toFixed(2)} (${p.percent}%)`
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '50%'],
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 3 },
        label: { show: true, formatter: '{b}\n{d}%' },
        data
      }
    ]
  })

  // 移动端自动调整大小
  pieChart.resize()
}

function renderBarChart() {
  if (!barChartRef.value) return
  if (!barChart) {
    barChart = echarts.init(barChartRef.value)
  }

  const months = statsByMonth.value.map(m => m.month)
  const amounts = statsByMonth.value.map(m => m.total)

  barChart.setOption({
    tooltip: {
      trigger: 'axis',
      formatter: (p: { name: string; value: number }[]) => {
        const item = p[0]
        return `${item.name}<br/>消费: ¥${item.value.toFixed(2)}`
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: months,
      axisLabel: { rotate: 0 }
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => `¥${v}` }
    },
    series: [
      {
        type: 'bar',
        data: amounts,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#79bbff' }
          ]),
          borderRadius: [6, 6, 0, 0]
        },
        barWidth: '40%'
      }
    ]
  })

  barChart.resize()
}

function onTimeRangeChange() {
  loadStats()
}

// 监听 resize 重绘图表
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    pieChart?.resize()
    barChart?.resize()
  })
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.statistics-page {
  padding: 12px;
}

.chart-section {
  margin-bottom: 24px;
}

.chart-title {
  font-size: 15px;
  font-weight: 600;
  margin: 16px 0 8px;
  color: #333;
}

.chart-container {
  width: 100%;
  height: 280px;
}

.empty-tip {
  padding: 40px 0;
}

.category-detail {
  margin-top: 8px;
}

.detail-row {
  display: flex;
  align-items: center;
  padding: 6px 0;
  gap: 8px;
}

.detail-rank {
  width: 20px;
  text-align: center;
  font-weight: 700;
  color: #999;
  font-size: 12px;
}

.detail-icon {
  font-size: 18px;
  width: 24px;
  text-align: center;
}

.detail-name {
  width: 60px;
  font-size: 12px;
  color: #666;
  text-align: right;
}

.detail-bar-wrapper {
  flex: 1;
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.detail-bar {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
  min-width: 2px;
}

.detail-amount {
  width: 80px;
  text-align: right;
  font-weight: 600;
  font-size: 12px;
  color: #333;
}

.detail-percent {
  width: 40px;
  text-align: right;
  font-size: 11px;
  color: #999;
}
</style>
