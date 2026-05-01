const app = getApp()

Page({
  data: {
    deviceId: null,
    device: {},
    latestEnvData: {},
    windowOperations: [],
    angle: 90,
    manualCount: 0,
    angleOptions: [
      { value: 45, label: '45°' },
      { value: 90, label: '90°' }
    ]
  },
  
  onLoad(options) {
    // 获取设备ID
    const deviceId = options.id
    if (!deviceId) {
      wx.showToast({
        title: '设备ID不存在',
        icon: 'none'
      })
      wx.navigateBack()
      return
    }
    
    this.setData({
      deviceId: deviceId
    })
    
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
    if (app.globalData.isLoggedIn && this.data.deviceId) {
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
      this.getDeviceDetail(),
      this.getLatestEnvData(),
      this.getWindowOperations(),
      this.getManualCount()
    ]).then(() => {
      wx.hideLoading()
    }).catch(err => {
      wx.hideLoading()
      console.error('加载数据失败', err)
    })
  },
  
  // 获取设备详情
  getDeviceDetail() {
    return new Promise((resolve, reject) => {
      app.request({
        url: `/api/devices/${this.data.deviceId}`,
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            device: res.data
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
      app.request({
        url: `/api/environment/${this.data.deviceId}/latest`,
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
  
  // 获取开窗记录
  getWindowOperations() {
    return new Promise((resolve, reject) => {
      app.request({
        url: `/api/window/operations/${this.data.deviceId}`,
        method: 'GET',
        data: {
          limit: 10
        }
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            windowOperations: res.data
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
  
  // 获取手动开窗次数
  getManualCount() {
    return new Promise((resolve, reject) => {
      app.request({
        url: `/api/window/manual_count/${this.data.deviceId}`,
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            manualCount: res.data.count
          })
        }
        resolve()
      }).catch(err => {
        resolve()
      })
    })
  },
  
  // 选择角度
  selectAngle(e) {
    const angle = e.currentTarget.dataset.angle
    this.setData({
      angle: angle
    })
    
    // 保存到设备配置
    app.request({
      url: `/api/devices/${this.data.deviceId}/angle`,
      method: 'PUT',
      data: { angle: angle }
    }).then(res => {
      if (res.code === 200) {
        this.setData({
          'device.auto_window_angle': angle
        })
      }
    }).catch(err => {
      console.error('保存角度设置失败', err)
    })
  },
  
  // 开窗
  openWindow() {
    // 显示加载动画
    wx.showLoading({
      title: '开窗中...'
    })
    
    app.request({
      url: `/api/window/open/${this.data.deviceId}`,
      method: 'POST',
      data: {
        angle: this.data.angle
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: res.message || '开窗成功',
          icon: 'success'
        })
        // 重新加载数据
        this.loadData()
      } else {
        wx.showToast({
          title: res.message || '开窗失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('开窗失败', err)
      wx.showToast({
        title: '开窗失败',
        icon: 'none'
      })
    })
  },
  
  // 关窗
  closeWindow() {
    // 显示加载动画
    wx.showLoading({
      title: '关窗中...'
    })
    
    app.request({
      url: `/api/window/close/${this.data.deviceId}`,
      method: 'POST'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '关窗成功',
          icon: 'success'
        })
        // 立即更新界面上的窗户角度为0
        this.setData({
          angle: 0
        })
        // 重新加载数据
        this.loadData()
      } else {
        wx.showToast({
          title: '关窗失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('关窗失败', err)
      wx.showToast({
        title: '关窗失败',
        icon: 'none'
      })
    })
  },
  
  })
