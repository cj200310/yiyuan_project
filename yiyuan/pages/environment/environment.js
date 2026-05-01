const app = getApp()

Page({
  data: {
    devices: [],
    deviceIndex: 0,
    selectedDevice: null,
    latestData: {},
    historyData: [],
    stats: {
      temperature: {
        min: null,
        max: null
      },
      humidity: {
        min: null,
        max: null
      },
      co_concentration: {
        avg: null
      }
    }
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
    
    // 加载设备列表
    this.getDevices()
  },
  
  // 获取设备列表
  getDevices() {
    // 显示加载动画
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: '/api/devices',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        const devices = res.data
        this.setData({
          devices: devices
        })
        
        // 如果有设备，默认选择第一个
        if (devices.length > 0) {
          this.setData({
            deviceIndex: 0,
            selectedDevice: devices[0]
          })
          // 加载环境数据
          this.loadEnvironmentData()
        }
      } else {
        wx.showToast({
          title: '加载设备失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('获取设备列表失败', err)
      wx.showToast({
        title: '加载设备失败',
        icon: 'none'
      })
    })
  },
  
  // 设备选择
  bindDeviceChange(e) {
    const index = e.detail.value
    const selectedDevice = this.data.devices[index]
    this.setData({
      deviceIndex: index,
      selectedDevice: selectedDevice
    })
    
    // 加载环境数据
    this.loadEnvironmentData()
  },
  
  // 加载环境数据
  loadEnvironmentData() {
    if (!this.data.selectedDevice) {
      return
    }
    
    // 显示加载动画
    wx.showLoading({
      title: '加载中...'
    })
    
    // 并行加载数据
    Promise.all([
      this.getLatestData(),
      this.getHistoryData(),
      this.getEnvironmentStats()
    ]).then(() => {
      wx.hideLoading()
    }).catch(err => {
      wx.hideLoading()
      console.error('加载环境数据失败', err)
    })
  },
  
  // 获取最新环境数据
  getLatestData() {
    return new Promise((resolve, reject) => {
      app.request({
        url: `/api/environment/${this.data.selectedDevice.id}/latest`,
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            latestData: res.data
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
  
  // 获取历史环境数据
  getHistoryData() {
    return new Promise((resolve, reject) => {
      app.request({
        url: `/api/environment/${this.data.selectedDevice.id}`,
        method: 'GET',
        data: {
          limit: 20
        }
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            historyData: res.data
          })
          resolve(res.data)
        } else {
          // 无数据时不报错
          resolve([])
        }
      }).catch(err => {
        // 无数据时不报错
        resolve([])
      })
    })
  },
  
  // 获取环境数据统计
  getEnvironmentStats() {
    return new Promise((resolve, reject) => {
      app.request({
        url: `/api/environment/stats/${this.data.selectedDevice.id}`,
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            stats: res.data
          })
          resolve(res.data)
        } else {
          // 无数据时不报错
          resolve(this.data.stats)
        }
      }).catch(err => {
        // 无数据时不报错
        resolve(this.data.stats)
      })
    })
  }
})
