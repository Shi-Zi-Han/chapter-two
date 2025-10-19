<template>
  <div class="interactive-chart">
    <div ref="chartContainer" class="chart-container"></div>
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <span>图表加载中...</span>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

export default {
  name: 'InteractiveChart',
  props: {
    chartConfig: {
      type: Object,
      required: true
    }
  },
  emits: ['data-hover', 'data-click'],
  setup(props, { emit }) {
    const chartContainer = ref(null)
    const chartInstance = ref(null)
    const loading = ref(false)

    const initChart = () => {
      if (!chartContainer.value) return
      
      if (chartInstance.value) {
        chartInstance.value.dispose()
      }
      
      chartInstance.value = echarts.init(chartContainer.value)
      setupChartEvents()
      updateChart()
    }

    const setupChartEvents = () => {
      if (!chartInstance.value) return

      chartInstance.value.on('mouseover', (params) => {
        emit('data-hover', {
          type: 'hover',
          data: params.data,
          name: params.name,
          seriesName: params.seriesName
        })
      })

      chartInstance.value.on('click', (params) => {
        emit('data-click', {
          type: 'click',
          data: params.data,
          name: params.name,
          seriesName: params.seriesName
        })
      })
    }

    const getChartOption = () => {
      const config = props.chartConfig
      
      switch (config.type) {
        case 'line':
          return getLineChartOption(config)
        case 'bar':
          return getBarChartOption(config)
        case 'barh':
          return getBarhChartOption(config)
        case 'stackArea':
          return getStackAreaChartOption(config)
        case 'histogram':
          return getHistogramOption(config)
        case 'pie':
          return getPieChartOption(config)
        case 'scatter':
          return getScatterChartOption(config)
        case 'boxplot':
          return getBoxplotOption(config)
        case 'radar':
          return getRadarChartOption(config)
        case 'errorBar':
          return getErrorBarChartOption(config)
        default:
          return getLineChartOption(config)
      }
    }

    const getLineChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center',
          textStyle: {
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        tooltip: {
          trigger: 'axis',
          formatter: function(params) {
            let result = params[0].name + '<br/>'
            params.forEach(param => {
              result += `${param.seriesName}: ${param.value}<br/>`
            })
            return result
          }
        },
        legend: {
          data: ['最高气温', '最低气温'],
          top: 30
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: config.data.x,
          name: '天数'
        },
        yAxis: {
          type: 'value',
          name: '温度 (°C)'
        },
        series: [
          {
            name: '最高气温',
            type: 'line',
            data: config.data.yMax,
            smooth: true,
            lineStyle: {
              width: 3,
              color: '#ff6b6b'
            },
            itemStyle: {
              color: '#ff6b6b'
            }
          },
          {
            name: '最低气温',
            type: 'line',
            data: config.data.yMin,
            smooth: true,
            lineStyle: {
              width: 3,
              color: '#4ecdc4'
            },
            itemStyle: {
              color: '#4ecdc4'
            }
          }
        ],
        dataZoom: [
          {
            type: 'inside',
            start: 0,
            end: 100
          }
        ]
      }
    }

    const getBarChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        xAxis: {
          type: 'category',
          data: config.data.x,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: 'GMV (亿元)'
        },
        series: [{
          data: config.data.y,
          type: 'bar',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#83bff6' },
              { offset: 1, color: '#188df0' }
            ])
          }
        }]
      }
    }

    const getBarhChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'value',
          name: '替代率'
        },
        yAxis: {
          type: 'category',
          data: config.data.y,
          axisLabel: {
            interval: 0,
            formatter: function(value) {
              return value.length > 10 ? value.substring(0, 10) + '...' : value
            }
          }
        },
        series: [{
          data: config.data.x,
          type: 'bar',
          itemStyle: {
            color: '#ff9f43'
          }
        }]
      }
    }

    const getStackAreaChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['物流A', '物流B', '物流C'],
          top: 30
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: config.data.x
        },
        yAxis: {
          type: 'value',
          name: '费用 (元)'
        },
        series: [
          {
            name: '物流A',
            type: 'line',
            stack: '总量',
            areaStyle: {},
            data: config.data.yA
          },
          {
            name: '物流B',
            type: 'line',
            stack: '总量',
            areaStyle: {},
            data: config.data.yB
          },
          {
            name: '物流C',
            type: 'line',
            stack: '总量',
            areaStyle: {},
            data: config.data.yC
          }
        ]
      }
    }

    const getHistogramOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross'
          }
        },
        xAxis: {
          type: 'category',
          data: Array.from({length: 8}, (_, i) => `${i*12.5}-${(i+1)*12.5}`)
        },
        yAxis: {
          type: 'value',
          name: '频数'
        },
        series: [{
          data: echarts.util.computeBins({
            data: config.data,
            binsMethod: 'squareRoot'
          }).bins.map(bin => bin.count),
          type: 'bar',
          itemStyle: {
            color: '#54a0ff'
          }
        }]
      }
    }

    const getPieChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: config.data.categories
        },
        series: [
          {
            name: '消费比例',
            type: 'pie',
            radius: '50%',
            data: config.data.categories.map((category, index) => ({
              value: config.data.values[index],
              name: category
            })),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
    }

    const getScatterChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: function(params) {
            return `速度: ${params.data[0]} km/h<br/>制动距离: ${params.data[1]} m`
          }
        },
        xAxis: {
          type: 'value',
          name: '速度 (km/h)',
          scale: true
        },
        yAxis: {
          type: 'value',
          name: '制动距离 (m)',
          scale: true
        },
        series: [{
          data: config.data.x.map((x, i) => [x, config.data.y[i]]),
          type: 'scatter',
          symbolSize: function(data) {
            return Math.sqrt(data[1]) * 2
          },
          itemStyle: {
            color: '#ff6b6b'
          }
        }]
      }
    }

    const getBoxplotOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          axisPointer: {
            type: 'shadow'
          }
        },
        xAxis: {
          type: 'category',
          data: ['2018年', '2017年']
        },
        yAxis: {
          type: 'value',
          name: '发电量 (亿千瓦时)',
          scale: true
        },
        series: [
          {
            name: 'boxplot',
            type: 'boxplot',
            data: [
              echarts.util.computeBoxplotStats(config.data['2018']),
              echarts.util.computeBoxplotStats(config.data['2017'])
            ],
            itemStyle: {
              color: '#ff9f43',
              borderColor: '#ff6b6b'
            }
          }
        ]
      }
    }

    const getRadarChartOption = (config) => {
      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {},
        radar: {
          indicator: config.data.indicators.map(indicator => ({
            name: indicator,
            max: 1
          }))
        },
        series: [{
          type: 'radar',
          data: config.data.values.map((values, index) => ({
            value: values,
            name: `测试者 ${index + 1}`
          })),
          areaStyle: {}
        }]
      }
    }

    const getErrorBarChartOption = (config) => {
      const seriesData = []
      const xAxisData = config.data.seasons
      let colorIndex = 0
      const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4']

      for (const [species, data] of Object.entries(config.data.species)) {
        seriesData.push({
          name: species,
          type: 'bar',
          data: data.values,
          itemStyle: {
            color: colors[colorIndex % colors.length]
          }
        })
        
        seriesData.push({
          name: species + '误差',
          type: 'scatter',
          data: data.values.map((value, index) => [
            index,
            value,
            data.errors[index]
          ]),
          symbolSize: function(data) {
            return data[2] * 10
          },
          itemStyle: {
            color: colors[colorIndex % colors.length]
          }
        })
        colorIndex++
      }

      return {
        title: {
          text: config.title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross'
          }
        },
        xAxis: {
          type: 'category',
          data: xAxisData
        },
        yAxis: {
          type: 'value',
          name: '生物量 (g/m²)'
        },
        series: seriesData
      }
    }

    const updateChart = async () => {
      if (!chartInstance.value) return
      
      loading.value = true
      await nextTick()
      
      try {
        const option = getChartOption()
        chartInstance.value.setOption(option, true)
      } catch (error) {
        console.error('图表更新失败:', error)
      } finally {
        loading.value = false
      }
    }

    const resizeChart = () => {
      if (chartInstance.value) {
        chartInstance.value.resize()
      }
    }

    onMounted(() => {
      initChart()
      window.addEventListener('resize', resizeChart)
    })

    onUnmounted(() => {
      if (chartInstance.value) {
        chartInstance.value.dispose()
      }
      window.removeEventListener('resize', resizeChart)
    })

    watch(() => props.chartConfig, () => {
      updateChart()
    }, { deep: true })

    return {
      chartContainer,
      loading
    }
  }
}
</script>

<style scoped>
.interactive-chart {
  position: relative;
  width: 100%;
  height: 100%;
}

.chart-container {
  width: 100%;
  height: 100%;
  min-height: 400px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>