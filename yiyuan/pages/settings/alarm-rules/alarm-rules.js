const app = getApp()

Page({
  data: {
    filterType: 'all',
    rules: []
  },
  
  onLoad() {
    this.loadRules()
  },
  
  onShow() {
    this.loadRules()
  },
  
  loadRules() {
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: '/api/system/alarm-rules',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200 && res.data) {
        this.setData({
          rules: res.data
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('加载规则失败:', err)
    })
  },
  
  setFilter(e) {
    this.setData({
      filterType: e.currentTarget.dataset.type
    })
  },
  
  getIcon(type) {
    const icons = {
      'co': '⚠️',
      'temperature': '🌡️',
      'humidity': '💧',
      'flame': '🔥'
    }
    return icons[type] || '📌'
  },
  
  getRuleName(type) {
    const names = {
      'co': 'CO浓度报警',
      'temperature': '温度异常报警',
      'humidity': '湿度异常报警',
      'flame': '火焰检测报警'
    }
    return names[type] || type
  },
  
  toggleRule(e) {
    const ruleId = e.currentTarget.dataset.id
    const enabled = e.detail.value
    
    wx.showLoading({
      title: '更新中...'
    })
    
    app.request({
      url: `/api/system/alarm-rules/${ruleId}/toggle`,
      method: 'POST',
      data: {
        enabled: enabled
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        this.loadRules()
        wx.showToast({
          title: enabled ? '已启用' : '已禁用',
          icon: 'success'
        })
      } else {
        wx.showToast({
          title: res.message || '操作失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('操作失败:', err)
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      })
    })
  }
})