<template>
  <div class="dashboard">
    <!-- 头部导航 -->
    <header class="header">
      <div class="header-content">
        <h1 class="title">📊 交互式数据可视化平台</h1>
        <p class="subtitle">基于Matplotlib教程的现代化可视化展示</p>
      </div>
      <div class="controls">
        <button class="control-btn" @click="exportAllData">
          📥 导出数据
        </button>
        <button class="control-btn" @click="toggleTheme">
          {{ isDarkTheme ? '☀️' : '🌙' }} 主题
        </button>
      </div>
    </header>

    <!-- 图表类型选择器 -->
    <div class="chart-selector">
      <div class="selector-container">
        <div 
          v-for="chartType in chartTypes" 
          :key="chartType.id"
          class="chart-type-card"
          :class="{ active: selectedChartType === chartType.id }"
          @click="selectChartType(chartType.id)"
        >
          <span class="icon">{{ chartType.icon }}</span>
          <span class="name">{{ chartType.name }}</span>
        </div>
      </div>
    </div>

    <!-- 主内容区域 -->
    <main class="main-content">
      <!-- 图表展示区域 -->
      <div class="chart-container">
        <div class="chart-header">
          <h2>{{ currentChartConfig.title }}</h2>
          <div class="chart-actions">
            <button class="action-btn" @click="downloadChart">
              📷 保存图片
            </button>
            <button class="action-btn" @click="resetZoom">
              🔍 重置缩放
            </button>
          </div>
        </div>
        
        <div class="chart-wrapper">
          <InteractiveChart 
            :chartConfig="currentChartConfig"
            :key="selectedChartType"
            @data-hover="handleDataHover"
            @data-click="handleDataClick"
          />
        </div>

        <!-- 数据详情面板 -->
        <div v-if="hoveredData" class="data-tooltip">
          <h4>数据详情</h4>
          <p>{{ hoveredData }}</p>
        </div>
      </div>

      <!-- 侧边控制面板 -->
      <aside class="control-panel">
        <div class="panel-section">
          <h3>📋 数据控制</h3>
          <div class="control-group">
            <label>数据筛选:</label>
            <input 
              v-model="dataFilter" 
              type="text" 
              placeholder="输入筛选条件..."
              class="filter-input"
            >
          </div>
          <div class="control-group">
            <label>图表样式:</label>
            <select v-model="chartStyle" class="style-select">
              <option value="default">默认样式</option>
              <option value="modern">现代风格</option>
              <option value="minimal">极简风格</option>
            </select>
          </div>
        </div>

        <div class="panel-section">
          <h3>⚙️ 交互设置</h3>
          <div class="control-group">
            <label>
              <input type="checkbox" v-model="enableZoom"> 启用缩放
            </label>
          </div>
          <div class="control-group">
            <label>
              <input type="checkbox" v-model="showTooltip"> 显示工具提示
            </label>
          </div>
          <div class="control-group">
            <label>
              <input type="checkbox" v-model="animateCharts"> 启用动画
            </label>
          </div>
        </div>

        <div class="panel-section">
          <h3>📊 数据统计</h3>
          <div class="stats">
            <div class="stat-item">
              <span class="stat-label">数据点数:</span>
              <span class="stat-value">{{ dataPoints }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">最大值:</span>
              <span class="stat-value">{{ maxValue }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">最小值:</span>
              <span class="stat-value">{{ minValue }}</span>
            </div>
          </div>
        </div>
      </aside>
    </main>

    <!-- 移动端底部导航 -->
    <div class="mobile-nav" v-if="isMobile">
      <button 
        v-for="chartType in mobileChartTypes" 
        :key="chartType.id"
        class="mobile-nav-btn"
        :class="{ active: selectedChartType === chartType.id }"
        @click="selectChartType(chartType.id)"
      >
        {{ chartType.icon }}
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { chartConfigs, chartTypes } from '../data/chartData.js'
import InteractiveChart from '../components/InteractiveChart.vue'

export default {
  name: 'Dashboard',
  components: {
    InteractiveChart
  },
  setup() {
    const selectedChartType = ref('lineChart')
    const isDarkTheme = ref(false)
    const dataFilter = ref('')
    const chartStyle = ref('default')
    const enableZoom = ref(true)
    const showTooltip = ref(true)
    const animateCharts = ref(true)
    const hoveredData = ref(null)
    const isMobile = ref(false)

    const currentChartConfig = computed(() => chartConfigs[selectedChartType.value])

    const dataPoints = computed(() => {
      const config = currentChartConfig.value
      if (config.type === 'lineChart') {
        return config.data.x.length
      }
      return 0
    })

    const maxValue = computed(() => {
      const config = currentChartConfig.value
      if (config.type === 'lineChart') {
        return Math.max(...config.data.yMax, ...config.data.yMin)
      }
      return 0
    })

    const minValue = computed(() => {
      const config = currentChartConfig.value
      if (config.type === 'lineChart') {
        return Math.min(...config.data.yMax, ...config.data.yMin)
      }
      return 0
    })

    const mobileChartTypes = computed(() => chartTypes.slice(0, 5))

    const checkMobile = () => {
      isMobile.value = window.innerWidth < 768
    }

    const selectChartType = (type) => {
      selectedChartType.value = type
    }

    const toggleTheme = () => {
      isDarkTheme.value = !isDarkTheme.value
      document.body.style.background = isDarkTheme.value 
        ? 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)'
        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }

    const exportAllData = () => {
      const dataStr = JSON.stringify(chartConfigs, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'chart-data.json'
      link.click()
      URL.revokeObjectURL(url)
    }

    const downloadChart = () => {
      // 实现图表下载功能
      console.log('下载图表')
    }

    const resetZoom = () => {
      // 实现重置缩放功能
      console.log('重置缩放')
    }

    const handleDataHover = (data) => {
      if (showTooltip.value) {
        hoveredData.value = data
      }
    }

    const handleDataClick = (data) => {
      console.log('点击数据:', data)
    }

    onMounted(() => {
      checkMobile()
      window.addEventListener('resize', checkMobile)
    })

    onUnmounted(() => {
      window.removeEventListener('resize', checkMobile)
    })

    return {
      chartTypes,
      selectedChartType,
      currentChartConfig,
      isDarkTheme,
      dataFilter,
      chartStyle,
      enableZoom,
      showTooltip,
      animateCharts,
      hoveredData,
      isMobile,
      mobileChartTypes,
      dataPoints,
      maxValue,
      minValue,
      selectChartType,
      toggleTheme,
      exportAllData,
      downloadChart,
      resetZoom,
      handleDataHover,
      handleDataClick
    }
  }
}
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.title {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 5px;
}

.subtitle {
  color: #666;
  font-size: 1.1rem;
}

.controls {
  display: flex;
  gap: 10px;
}

.control-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  cursor: pointer;
  transition: transform 0.2s;
}

.control-btn:hover {
  transform: translateY(-2px);
}

.chart-selector {
  margin-bottom: 30px;
}

.selector-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
}

.chart-type-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.chart-type-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.chart-type-card.active {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
}

.icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

.name {
  font-weight: 600;
  color: #333;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 30px;
  min-height: 600px;
}

.chart-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h2 {
  color: #333;
  font-size: 1.5rem;
}

.chart-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f5f5f5;
}

.chart-wrapper {
  height: 400px;
  position: relative;
}

.data-tooltip {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.control-panel {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 20px;
}

.panel-section {
  margin-bottom: 25px;
}

.panel-section h3 {
  margin-bottom: 15px;
  color: #333;
  font-size: 1.1rem;
}

.control-group {
  margin-bottom: 15px;
}

.control-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.filter-input, .style-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.stat-label {
  color: #666;
}

.stat-value {
  font-weight: 600;
  color: #333;
}

.mobile-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  display: flex;
  justify-content: space-around;
  padding: 10px;
  border-top: 1px solid #ddd;
  display: none;
}

.mobile-nav-btn {
  padding: 15px;
  border: none;
  background: none;
  font-size: 1.5rem;
  cursor: pointer;
}

.mobile-nav-btn.active {
  color: #667eea;
}

@media (max-width: 768px) {
  .dashboard {
    padding: 10px;
  }

  .header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }

  .main-content {
    grid-template-columns: 1fr;
  }

  .control-panel {
    position: static;
  }

  .mobile-nav {
    display: flex;
  }

  .selector-container {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 480px) {
  .selector-container {
    grid-template-columns: repeat(2, 1fr);
  }

  .chart-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
}
</style>