const app = getApp()

Page({
  data: {
    thresholds: {
      co_threshold: 20,
      temp_min: 8,
      temp_max: 38,
      humidity_min: 10,
      humidity_max: 60,
      flame_enabled: true
    }
  },
  
  onLoad() {
    this.loadThresholds()
  },
  
  loadThresholds() {
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: '/api/system/config',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200 && res.data) {
        const config = res.data
        this.setData({
          thresholds: {
            co_threshold: parseFloat(config.co_threshold) || 15,
            temp_min: parseFloat(config.temp_min) || 8,
            temp_max: parseFloat(config.temp_max) || 38,
            humidity_min: parseFloat(config.humidity_min) || 10,
            humidity_max: parseFloat(config.humidity_max) || 60,
            flame_enabled: config.flame_enabled === 'true' || config.flame_enabled === 'True' || config.flame_enabled === true || config.flame_enabled === 1 || config.flame_enabled === '1'
          }
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('加载阈值失败:', err)
    })
  },
  
  onCoThresholdInput(e) {
    this.setData({
      'thresholds.co_threshold': parseFloat(e.detail.value) || 0
    })
  },
  
  onTempMinInput(e) {
    this.setData({
      'thresholds.temp_min': parseFloat(e.detail.value) || 0
    })
  },
  
  onTempMaxInput(e) {
    this.setData({
      'thresholds.temp_max': parseFloat(e.detail.value) || 0
    })
  },
  
  onHumidityMinInput(e) {
    this.setData({
      'thresholds.humidity_min': parseFloat(e.detail.value) || 0
    })
  },
  
  onHumidityMaxInput(e) {
    this.setData({
      'thresholds.humidity_max': parseFloat(e.detail.value) || 0
    })
  },
  
  onFlameSwitchChange(e) {
    this.setData({
      'thresholds.flame_enabled': e.detail.value
    })
  },
  
  saveThresholds() {
    const { thresholds } = this.data
    
    if (thresholds.temp_min >= thresholds.temp_max) {
      wx.showToast({
        title: '温度下限必须小于上限',
        icon: 'none'
      })
      return
    }
    
    if (thresholds.humidity_min >= thresholds.humidity_max) {
      wx.showToast({
        title: '湿度下限必须小于上限',
        icon: 'none'
      })
      return
    }
    
    wx.showLoading({
      title: '保存中...'
    })
    
    app.request({
      url: '/api/system/config',
      method: 'POST',
      data: thresholds
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      } else {
        wx.showToast({
          title: res.message || '保存失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('保存失败:', err)
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    })
  }
})