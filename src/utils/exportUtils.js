// 数据导出工具函数
export const exportUtils = {
  // 导出JSON数据
  exportToJSON(data, filename = 'chart-data.json') {
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    this.downloadFile(dataBlob, filename)
  },

  // 导出CSV数据
  exportToCSV(data, filename = 'chart-data.csv') {
    let csvContent = ''
    
    if (Array.isArray(data)) {
      // 处理数组数据
      const headers = Object.keys(data[0]).join(',')
      const rows = data.map(row => 
        Object.values(row).map(value => 
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      ).join('\n')
      csvContent = headers + '\n' + rows
    } else {
      // 处理对象数据
      csvContent = this.objectToCSV(data)
    }
    
    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    this.downloadFile(dataBlob, filename)
  },

  // 对象转CSV
  objectToCSV(obj) {
    const rows = []
    
    // 添加标题行
    const headers = ['Key', 'Value']
    rows.push(headers.join(','))
    
    // 添加数据行
    Object.entries(obj).forEach(([key, value]) => {
      const row = [
        `"${String(key).replace(/"/g, '""')}"`,
        `"${String(value).replace(/"/g, '""')}"`
      ]
      rows.push(row.join(','))
    })
    
    return rows.join('\n')
  },

  // 下载文件
  downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    URL.revokeObjectURL(url)
  },

  // 图表截图导出
  exportChartAsImage(chartInstance, filename = 'chart.png') {
    if (!chartInstance) {
      console.error('图表实例不存在')
      return
    }
    
    try {
      const dataURL = chartInstance.getDataURL({
        type: 'png',
        pixelRatio: 2,
        backgroundColor: '#fff'
      })
      
      const link = document.createElement('a')
      link.href = dataURL
      link.download = filename
      link.style.display = 'none'
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('图表导出失败:', error)
    }
  },

  // 批量导出所有图表数据
  exportAllCharts(chartConfigs) {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
    
    // 导出JSON格式
    this.exportToJSON(chartConfigs, `charts-data-${timestamp}.json`)
    
    // 导出CSV格式
    const flattenedData = this.flattenChartData(chartConfigs)
    this.exportToCSV(flattenedData, `charts-data-${timestamp}.csv`)
  },

  // 扁平化图表数据用于CSV导出
  flattenChartData(chartConfigs) {
    const flattened = []
    
    Object.entries(chartConfigs).forEach(([chartKey, config]) => {
      if (config.data) {
        if (Array.isArray(config.data)) {
          config.data.forEach((item, index) => {
            flattened.push({
              chartType: chartKey,
              chartTitle: config.title,
              dataIndex: index,
              ...item
            })
          })
        } else if (typeof config.data === 'object') {
          Object.entries(config.data).forEach(([dataKey, value]) => {
            if (Array.isArray(value)) {
              value.forEach((item, index) => {
                flattened.push({
                  chartType: chartKey,
                  chartTitle: config.title,
                  dataKey: dataKey,
                  dataIndex: index,
                  value: item
                })
              })
            } else {
              flattened.push({
                chartType: chartKey,
                chartTitle: config.title,
                dataKey: dataKey,
                value: value
              })
            }
          })
        }
      }
    })
    
    return flattened
  }
}

export default exportUtils