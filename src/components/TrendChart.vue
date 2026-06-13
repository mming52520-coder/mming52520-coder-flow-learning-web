<script setup lang="ts">
import * as echarts from 'echarts'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  type?: 'completion' | 'mood'
  data: Array<{
    date: string
    completed?: number
    anxietyLevel?: number
    focusLevel?: number
    escapeLevel?: number
  }>
}>()

const chartRef = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null

function renderChart() {
  if (!chartRef.value) return
  chart ||= echarts.init(chartRef.value)
  const dates = props.data.map((item) => item.date.slice(5))

  if (props.type === 'mood') {
    chart.setOption({
      color: ['#ff9f0a', '#34c759', '#8e8e93'],
      grid: { left: 34, right: 18, top: 34, bottom: 28 },
      legend: { top: 0, right: 0 },
      xAxis: { type: 'category', data: dates, axisTick: { show: false }, axisLine: { lineStyle: { color: '#d2d2d7' } } },
      yAxis: { type: 'value', min: 0, max: 10, interval: 2, splitLine: { lineStyle: { color: 'rgba(0,0,0,0.05)' } } },
      tooltip: { trigger: 'axis' },
      series: [
        { name: '焦虑', type: 'line', smooth: true, symbolSize: 6, data: props.data.map((item) => item.anxietyLevel ?? 0) },
        { name: '注意力', type: 'line', smooth: true, symbolSize: 6, data: props.data.map((item) => item.focusLevel ?? 0) },
        { name: '逃避', type: 'line', smooth: true, symbolSize: 6, data: props.data.map((item) => item.escapeLevel ?? 0) },
      ],
    })
    return
  }

  chart.setOption({
    grid: { left: 30, right: 16, top: 28, bottom: 28 },
    xAxis: { type: 'category', data: dates, axisTick: { show: false }, axisLine: { lineStyle: { color: '#d2d2d7' } } },
    yAxis: { type: 'value', min: 0, max: 1, interval: 1, splitLine: { lineStyle: { color: 'rgba(0,0,0,0.05)' } } },
    tooltip: { trigger: 'axis' },
    series: [
      {
        name: '完成',
        type: 'bar',
        data: props.data.map((item) => item.completed ?? 0),
        itemStyle: { color: '#0071e3', borderRadius: [9, 9, 0, 0] },
      },
    ],
  })
}

function resize() {
  chart?.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', resize)
})

watch(() => props.data, renderChart, { deep: true })

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  chart?.dispose()
})
</script>

<template>
  <div ref="chartRef" class="trend-chart" />
</template>

<style scoped>
.trend-chart {
  width: 100%;
  height: 300px;
  min-width: 0;
}

@media (max-width: 768px) {
  .trend-chart {
    height: 240px;
  }
}
</style>
