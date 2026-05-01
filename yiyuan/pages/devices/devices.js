const app = getApp()

Page({
  data: {
    devices: []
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
  
  onShow() {
    // 页面显示时重新加载设备列表
    if (app.globalData.isLoggedIn) {
      this.getDevices()
    }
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
      console.log('设备列表API返回:', res)
      if (res.code === 200) {
        console.log('设备数据:', res.data)
        console.log('设备数据类型:', typeof res.data)
        console.log('第一个设备:', res.data[0])
        this.setData({
          devices: res.data
        })
        console.log('页面数据:', this.data.devices)
        console.log('页面数据长度:', this.data.devices.length)
      } else {
        console.log('API返回错误:', res)
        wx.showToast({
          title: res.message || '加载设备失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('获取设备列表失败:', err)
      console.error('错误类型:', typeof err)
      console.error('错误详情:', JSON.stringify(err))
      
      // 检查是否是Token过期或未登录
      if (err.statusCode === 401) {
        wx.showToast({
          title: '登录已过期，请重新登录',
          icon: 'none'
        })
        setTimeout(() => {
          wx.redirectTo({
            url: '/pages/login/login'
          })
        }, 1500)
      } else {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        })
      }
    })
  },
  
  // 跳转到设备详情页
  goToDeviceDetail(e) {
    console.log('点击了设备条目', e)
    console.log('currentTarget:', e.currentTarget)
    console.log('currentTarget.dataset:', e.currentTarget.dataset)
    console.log('currentTarget.dataset.deviceId:', e.currentTarget.dataset.deviceId)
    console.log('target.dataset:', e.target.dataset)
    
    const deviceId = e.currentTarget.dataset.deviceId
    console.log('设备ID:', deviceId)
    
    // 尝试其他方式获取
    const deviceId2 = e.currentTarget.dataset['device-id']
    console.log('设备ID(横线方式):', deviceId2)
    
    // 尝试不带横线的方式
    const deviceId3 = e.currentTarget.dataset.deviceid
    console.log('设备ID(无横线方式):', deviceId3)
    
    if (!deviceId && !deviceId2 && !deviceId3) {
      wx.showToast({
        title: '设备ID为空',
        icon: 'none'
      })
      return
    }
    
    const finalDeviceId = deviceId || deviceId2
    
    wx.navigateTo({
      url: `/pages/devices/detail/detail?id=${finalDeviceId}`,
      success: () => {
        console.log('跳转到详情页成功')
      },
      fail: (err) => {
        console.error('跳转失败:', err)
        wx.showToast({
          title: '跳转失败',
          icon: 'none'
        })
      }
    })
  },
  
  // 测试跳转详情页
  testGoToDetail() {
    console.log('测试跳转详情页，设备ID=1')
    wx.navigateTo({
      url: '/pages/devices/detail/detail?id=1',
      success: () => {
        console.log('测试跳转成功')
      },
      fail: (err) => {
        console.error('测试跳转失败:', err)
        wx.showToast({
          title: '测试跳转失败',
          icon: 'none'
        })
      }
    })
  },
  
  // 自动开窗
  autoOpenWindow(e) {
    const deviceId = e.currentTarget.dataset.deviceId
    
    console.log('自动开窗，设备ID:', deviceId)
    
    wx.navigateTo({
      url: `/pages/auto-window/auto-window?id=${deviceId}`
    })
  }
})
