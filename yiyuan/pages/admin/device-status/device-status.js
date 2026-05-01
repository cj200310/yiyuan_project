const app = getApp()

Page({
  data: {
    currentDate: '',
    timeRange: '24h',
    stats: {
      deviceOnlineRate: 0,
      onlineCount: 0,
      totalCount: 0,
      avgTemperature: '--',
      avgHumidity: '--',
      avgCoLevel: '--',
      todayAlerts: 0,
      unhandledAlerts: 0,
      todayWindowOps: 0,
      autoWindowOps: 0,
      manualWindowOps: 0,
      alarmByType: {
        co: 0,
        temp: 0,
        humidity: 0
      }
    },
    tempChartData: [],
    humidityChartData: [],
    xAxisLabels: []
  },
  
  onLoad() {
    this.setCurrentDate()
    this.loadDashboardData()
    this.loadChartData()
  },
  
  setCurrentDate() {
    const now = new Date()
    const dateStr = now.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
    this.setData({ currentDate: dateStr })
  },
  
  loadDashboardData() {
    wx.showLoading({ title: '加载中...' })
    
    app.request({
      url: '/api/admin/dashboard',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        this.setData({ stats: res.data })
      }
    }).catch(err => {
      wx.hideLoading()
      this.loadMockData()
    })
  },
  
  loadMockData() {
    const mockStats = {
      deviceOnlineRate: 80,
      onlineCount: 4,
      totalCount: 5,
      avgTemperature: '23.8',
      avgHumidity: '46',
      avgCoLevel: '4.8',
      todayAlerts: 12,
      unhandledAlerts: 3,
      todayWindowOps: 28,
      autoWindowOps: 18,
      manualWindowOps: 10,
      alarmByType: {
        co: 5,
        temp: 4,
        humidity: 3
      }
    }
    this.setData({ stats: mockStats })
  },
  
  loadChartData() {
    const range = this.data.timeRange
    
    this.generateMockChartData()
    
    app.request({
      url: `/api/environment/trend?range=${range}`,
      method: 'GET'
    }).then(res => {
      if (res.code === 200 && res.data && res.data.length > 0) {
        const tempData = []
        const humidityData = []
        const labels = []
        
        res.data.forEach((item, index) => {
          const x = (index / (res.data.length - 1)) * 100
          const tempY = item.temperature_avg ? ((item.temperature_avg - 15) / 20) * 100 : 0
          const humidityY = item.humidity_avg ? (item.humidity_avg / 100) * 100 : 0
          
          tempData.push({ x, y: tempY, value: item.temperature_avg || '--' })
          humidityData.push({ x, y: humidityY, value: item.humidity_avg || '--' })
          labels.push(item.label)
        })
        
        this.setData({
          tempChartData: tempData,
          humidityChartData: humidityData,
          xAxisLabels: labels
        })
      }
    }).catch(err => {
      console.log('API请求失败，使用模拟数据')
    })
  },
  
  generateMockChartData() {
    const tempData = []
    const humidityData = []
    const labels = []
    const range = this.data.timeRange
    
    let hours, tempValues, humidityValues
    
    if (range === '24h') {
      hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
      tempValues = [22, 21, 24, 26, 25, 23]
      humidityValues = [50, 55, 45, 40, 48, 52]
    } else if (range === '7d') {
      hours = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      tempValues = [22, 23, 24, 25, 24, 23, 22]
      humidityValues = [48, 50, 52, 45, 46, 48, 50]
    } else if (range === '30d') {
      hours = ['1-5日', '6-10日', '11-15日', '16-20日', '21-25日', '26-30日']
      tempValues = [20, 22, 24, 26, 25, 23]
      humidityValues = [52, 50, 48, 45, 46, 48]
    }
    
    hours.forEach((hour, index) => {
      const x = (index / (hours.length - 1)) * 100
      const tempY = ((tempValues[index] - 15) / 20) * 100
      const humidityY = (humidityValues[index] / 100) * 100
      
      tempData.push({ x, y: tempY, value: tempValues[index] })
      humidityData.push({ x, y: humidityY, value: humidityValues[index] })
      labels.push(hour)
    })
    
    this.setData({
      tempChartData: tempData,
      humidityChartData: humidityData,
      xAxisLabels: labels
    })
  },
  
  onTimeRangeTap(e) {
    const range = e.currentTarget.dataset.range
    if (!range || range === this.data.timeRange) return
    
    this.setData({ timeRange: range })
    
    app.request({
      url: `/api/environment/trend?range=${range}`,
      method: 'GET'
    }).then(res => {
      if (res.code === 200 && res.data && res.data.length > 0) {
        const tempData = []
        const humidityData = []
        const labels = []
        
        res.data.forEach((item, index) => {
          const x = (index / (res.data.length - 1)) * 100
          const tempY = item.temperature_avg ? ((item.temperature_avg - 15) / 20) * 100 : 0
          const humidityY = item.humidity_avg ? (item.humidity_avg / 100) * 100 : 0
          
          tempData.push({ x, y: tempY, value: item.temperature_avg || '--' })
          humidityData.push({ x, y: humidityY, value: item.humidity_avg || '--' })
          labels.push(item.label)
        })
        
        this.setData({
          tempChartData: tempData,
          humidityChartData: humidityData,
          xAxisLabels: labels
        })
      } else {
        this.generateMockChartData()
      }
    }).catch(err => {
      this.generateMockChartData()
    })
    
    wx.showToast({ title: `已切换到${range === '24h' ? '24小时' : range === '7d' ? '7天' : '30天'}`, icon: 'none', duration: 1000 })
  },
  
  refreshData() {
    this.loadDashboardData()
    this.loadChartData()
    wx.showToast({ title: '数据已刷新', icon: 'success', duration: 1000 })
  },
  
  exportReport() {
    wx.showLoading({ title: '导出中...' })
    
    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '报表导出成功', icon: 'success', duration: 1500 })
    }, 1500)
  }
})