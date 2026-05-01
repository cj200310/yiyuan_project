// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 检查登录状态
    this.checkLoginStatus()
  },
  
  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    if (token) {
      // 验证token是否有效
      this.request({
        url: '/api/user/info',
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.globalData.userInfo = res.data
          this.globalData.isLoggedIn = true
        } else {
          // token无效，清除登录状态
          this.clearLoginStatus()
        }
      }).catch(() => {
        this.clearLoginStatus()
      })
    }
  },
  
  // 清除登录状态
  clearLoginStatus() {
    wx.removeStorageSync('token')
    this.globalData.userInfo = null
    this.globalData.isLoggedIn = false
  },
  

  
  // 封装网络请求
  request(options) {
    const token = wx.getStorageSync('token')
    const baseUrl = 'http://10.40.98.249:5000' // 后端服务地址
    
    return new Promise((resolve, reject) => {
      wx.request({
        url: baseUrl + options.url,
        method: options.method || 'GET',
        data: options.data || {},
        header: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: res => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(res)
          }
        },
        fail: err => {
          reject(err)
        }
      })
    })
  },
  
  globalData: {
    userInfo: null,
    isLoggedIn: false,
    baseUrl: 'http://localhost:5000' // 后端服务地址
  }
})
