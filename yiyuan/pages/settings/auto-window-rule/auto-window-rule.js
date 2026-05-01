const app = getApp()

Page({
  data: {
    rules: {
      co_enabled: true,
      co_angle: 90,
      temp_humi_enabled: true,
      temp_humi_angle: 45,
      flame_enabled: true,
      flame_angle: 90
    }
  },
  
  onLoad() {
    this.loadRules()
  },
  
  loadRules() {
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: '/api/system/auto-window-rules',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200 && res.data) {
        const rules = res.data
        this.setData({
          rules: {
            co_enabled: rules.co_enabled === 'true' || rules.co_enabled === true,
            co_angle: parseInt(rules.co_angle) || 90,
            temp_humi_enabled: rules.temp_humi_enabled === 'true' || rules.temp_humi_enabled === true,
            temp_humi_angle: parseInt(rules.temp_humi_angle) || 45,
            flame_enabled: rules.flame_enabled === 'true' || rules.flame_enabled === true,
            flame_angle: parseInt(rules.flame_angle) || 90
          }
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('加载规则失败:', err)
    })
  },
  
  onCoSwitchChange(e) {
    this.setData({
      'rules.co_enabled': e.detail.value
    })
  },
  
  setCoAngle(e) {
    this.setData({
      'rules.co_angle': parseInt(e.currentTarget.dataset.angle)
    })
  },
  
  onTempHumiSwitchChange(e) {
    this.setData({
      'rules.temp_humi_enabled': e.detail.value
    })
  },
  
  setTempHumiAngle(e) {
    this.setData({
      'rules.temp_humi_angle': parseInt(e.currentTarget.dataset.angle)
    })
  },
  
  onFlameSwitchChange(e) {
    this.setData({
      'rules.flame_enabled': e.detail.value
    })
  },
  
  setFlameAngle(e) {
    this.setData({
      'rules.flame_angle': parseInt(e.currentTarget.dataset.angle)
    })
  },
  
  saveRules() {
    wx.showLoading({
      title: '保存中...'
    })
    
    app.request({
      url: '/api/system/auto-window-rules',
      method: 'POST',
      data: this.data.rules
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
      } else if (res.code === 403) {
        wx.showToast({
          title: '无管理员权限',
          icon: 'none'
        })
      } else {
        wx.showToast({
          title: res.message || '保存失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('保存失败:', err)
      
      if (err.statusCode === 403) {
        wx.showToast({
          title: '无管理员权限',
          icon: 'none'
        })
      } else {
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    })
  }
})