const app = getApp()

Page({
  data: {
    userInfo: {}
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
    
    // 加载用户信息
    this.getUserInfo()
  },
  
  onShow() {
    // 页面显示时重新加载用户信息
    if (app.globalData.isLoggedIn) {
      this.getUserInfo()
    }
  },
  
  // 获取用户信息
  getUserInfo() {
    app.request({
      url: '/api/user/info',
      method: 'GET'
    }).then(res => {
      if (res.code === 200) {
        this.setData({
          userInfo: res.data
        })
      }
    }).catch(err => {
      console.error('获取用户信息失败', err)
    })
  },
  
  // 跳转到管理员功能
  goToAdmin() {
    if (this.data.userInfo.role === 'admin') {
      wx.navigateTo({
        url: '/pages/admin/admin'
      })
    } else {
      wx.showToast({
        title: '无管理员权限',
        icon: 'none'
      })
    }
  },
  
  // 清除缓存
  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存数据吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除缓存
          wx.clearStorageSync()
          wx.showToast({
            title: '缓存已清除',
            icon: 'success'
          })
        }
      }
    })
  },
  
  // 关于系统
  about() {
    wx.showModal({
      title: '关于系统',
      content: 'STM32+云平台的医院环境数据采集与智能分析系统 v1.0.0\n\n',
      showCancel: false
    })
  },
  
  // 退出登录
  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除登录状态
          app.clearLoginStatus()
          // 跳转到登录页面
          wx.redirectTo({
            url: '/pages/login/login'
          })
        }
      }
    })
  }
})
