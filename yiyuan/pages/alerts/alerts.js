const app = getApp()

Page({
  data: {
    alerts: [],
    unprocessedCount: 0,
    totalCount: 0,
    todayCount: 0,
    showDetail: false,
    currentAlert: {},
    filterStatus: 'all'
  },
  
  onLoad() {
    if (!app.globalData.isLoggedIn) {
      wx.redirectTo({
        url: '/pages/login/login'
      })
      return
    }
    
    this.getAlerts()
  },
  
  onShow() {
    if (app.globalData.isLoggedIn) {
      this.getAlerts()
    }
  },
  
  getAlerts() {
    const that = this
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: '/api/alerts',
      method: 'GET'
    }).then(function(res) {
      wx.hideLoading()
      if (res.code === 200) {
        let alerts = res.data.map(function(alert) {
          return {
            ...alert,
            icon: that.getAlertIcon(alert.alert_type),
            typeText: that.getAlertTypeText(alert.alert_type),
            statusText: that.getAlertStatusText(alert.status)
          }
        })
        
        if (that.data.filterStatus !== 'all') {
          alerts = alerts.filter(function(alert) {
            return alert.status === that.data.filterStatus
          })
        }
        
        const unprocessedCount = res.data.filter(function(alert) {
          return alert.status === 'unprocessed'
        }).length
        const today = new Date().toDateString()
        const todayCount = res.data.filter(function(alert) {
          const alertDate = new Date(alert.timestamp).toDateString()
          return alertDate === today
        }).length
        
        that.setData({
          alerts: alerts,
          unprocessedCount: unprocessedCount,
          totalCount: res.data.length,
          todayCount: todayCount
        })
      } else {
        wx.showToast({
          title: '加载报警失败',
          icon: 'none'
        })
      }
    }).catch(function(err) {
      wx.hideLoading()
      console.error('获取报警列表失败', err)
      wx.showToast({
        title: '加载报警失败',
        icon: 'none'
      })
    })
  },
  
  setFilterStatus(e) {
    const status = e.currentTarget.dataset.status
    this.setData({ filterStatus: status })
    this.getAlerts()
  },
  
  showAlertDetail(e) {
    const alertId = e.currentTarget.dataset.alertId
    const alert = this.data.alerts.find(item => item.id === alertId)
    if (alert) {
      this.setData({
        showDetail: true,
        currentAlert: alert
      })
    }
  },
  
  closeAlertDetail() {
    this.setData({
      showDetail: false,
      currentAlert: {}
    })
  },
  
  stopPropagation() {},
  
  processAlert(e) {
    const status = e.currentTarget.dataset.status
    const alertId = this.data.currentAlert.id
    
    wx.showLoading({
      title: '处理中...'
    })
    
    app.request({
      url: `/api/alerts/${alertId}/process`,
      method: 'PUT',
      data: {
        status: status
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '处理成功',
          icon: 'success'
        })
        this.closeAlertDetail()
        this.getAlerts()
      } else {
        wx.showToast({
          title: '处理失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('处理报警失败', err)
      wx.showToast({
        title: '处理失败',
        icon: 'none'
      })
    })
  },
  
  getAlertTypeText(type) {
    switch (type) {
      case 'co_exceed':
        return 'CO浓度超标'
      case 'flame':
        return '火焰检测'
      case 'temp_humidity_abnormal':
        return '温湿度异常'
      default:
        return '未知类型'
    }
  },
  
  getAlertIcon(type) {
    switch (type) {
      case 'co_exceed':
        return '💨'
      case 'flame':
        return '🔥'
      case 'temp_humidity_abnormal':
        return '🌡️'
      default:
        return '❓'
    }
  },
  
  getAlertStatusText(status) {
    if (status && status.includes('unprocess')) {
      return '未处理'
    } else if (status === 'viewed') {
      return '已查看'
    } else if (status === 'processed') {
      return '已处理'
    } else if (status === 'false_alarm') {
      return '误报'
    } else {
      return '未知状态'
    }
  },
  
  formatTime(timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${month}-${day} ${hours}:${minutes}`
  }
})