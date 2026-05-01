const app = getApp()

Page({
  data: {
    userInfo: {},
    devices: [],
    latestEnvData: {},
    hasUserInfo: false
  },
  
  onLoad() {
    // 检查登录状态
    if (!app.globalData.isLoggedIn) {
      // 跳转到登录页面
      wx.redirectTo({
        url: '/pages/login/login'
      })
      return
    }
    
    // 加载数据
    this.loadData()
  },
  
  onShow() {
    // 页面显示时重新加载数据
    if (app.globalData.isLoggedIn) {
      this.loadData()
    }
  },
  
  // 加载数据
  loadData() {
    // 显示加载动画
    wx.showLoading({
      title: '加载中...'
    })
    
    // 并行加载数据
    Promise.all([
      this.getUserInfo(),
      this.getDevices(),
      this.getLatestEnvData()
    ]).then(() => {
      wx.hideLoading()
    }).catch(err => {
      wx.hideLoading()
      console.error('加载数据失败', err)
    })
  },
  
  // 获取用户信息
  getUserInfo() {
    return new Promise((resolve, reject) => {
      app.request({
        url: '/api/user/info',
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            userInfo: res.data
          })
          resolve(res.data)
        } else {
          reject(res)
        }
      }).catch(err => {
        reject(err)
      })
    })
  },
  
  // 获取设备列表
  getDevices() {
    return new Promise((resolve, reject) => {
      app.request({
        url: '/api/devices',
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            devices: res.data
          })
          resolve(res.data)
        } else {
          reject(res)
        }
      }).catch(err => {
        reject(err)
      })
    })
  },
  
  // 获取最新环境数据
  getLatestEnvData() {
    return new Promise((resolve, reject) => {
      // 假设第一个设备的ID为1
      const deviceId = this.data.devices[0]?.id || 1
      
      app.request({
        url: `/api/environment/${deviceId}/latest`,
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            latestEnvData: res.data
          })
          resolve(res.data)
        } else {
          // 无数据时不报错
          resolve({})
        }
      }).catch(err => {
        // 无数据时不报错
        resolve({})
      })
    })
  },
  
  // 跳转到设备详情
  goToDeviceDetail(e) {
    const deviceId = e.currentTarget.dataset.deviceId
    wx.navigateTo({
      url: `/pages/devices/detail/detail?id=${deviceId}`
    })
  },
  
  // 跳转到环境数据页面
  goToEnvironment() {
    wx.navigateTo({
      url: '/pages/environment/environment'
    })
  },
  
  // 跳转到报警页面
  goToAlerts() {
    wx.switchTab({
      url: '/pages/alerts/alerts'
    })
  },
  
  // 跳转到设备管理页面
  goToDevices() {
    wx.switchTab({
      url: '/pages/devices/devices'
    })
  },
  
  // 跳转到系统设置页面
  goToSettings() {
    wx.switchTab({
      url: '/pages/settings/settings'
    })
  }
})
