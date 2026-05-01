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
    
    // 检查管理员权限
    this.checkAdminPermission()
  },
  
  onShow() {
    // 页面显示时重新检查权限
    if (app.globalData.isLoggedIn) {
      this.checkAdminPermission()
    }
  },
  
  // 检查管理员权限
  checkAdminPermission() {
    app.request({
      url: '/api/user/info',
      method: 'GET'
    }).then(res => {
      if (res.code === 200) {
        this.setData({
          userInfo: res.data
        })
        
        // 检查是否为管理员
        if (res.data.role !== 'admin') {
          wx.showToast({
            title: '无管理员权限',
            icon: 'none'
          })
          // 跳转到设置页面
          wx.redirectTo({
            url: '/pages/settings/settings'
          })
        }
      }
    }).catch(err => {
      console.error('获取用户信息失败', err)
      wx.showToast({
        title: '获取权限失败',
        icon: 'none'
      })
      // 跳转到设置页面
      wx.redirectTo({
        url: '/pages/settings/settings'
      })
    })
  },
  
  // 跳转到用户账号管理
  goToUserManagement() {
    wx.navigateTo({
      url: '/pages/admin/user-management/user-management'
    })
  },
  
  // 跳转到角色权限管理
  goToRoleManagement() {
    // 显示提示
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },
  
  // 跳转到科室信息管理
  goToDepartmentManagement() {
    wx.navigateTo({
      url: '/pages/admin/department-management/department-management'
    })
  },
  

  
  // 跳转到报警阈值设置
  goToAlertThresholds() {
    wx.navigateTo({
      url: '/pages/settings/alarm-threshold/alarm-threshold'
    })
  },
  
  // 跳转到自动开窗规则
  goToAutoWindowRules() {
    wx.navigateTo({
      url: '/pages/settings/auto-window-rule/auto-window-rule'
    })
  },
  
  // 跳转到报警规则管理
  goToAlertRules() {
    wx.navigateTo({
      url: '/pages/settings/alarm-rules/alarm-rules'
    })
  },
  
  // 跳转到设备信息管理
  goToDeviceManagement() {
    wx.navigateTo({
      url: '/pages/admin/device-management/device-management'
    })
  },
  
  // 跳转到设备状态监控
  goToDeviceStatus() {
    wx.navigateTo({
      url: '/pages/admin/device-status/device-status'
    })
  },
  
  // 跳转到数据概览
  goToDataOverview() {
    // 显示提示
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },
  
  // 跳转到环境预测
  goToEnvironmentPrediction() {
    wx.navigateTo({
      url: '/pages/admin/environment-prediction/environment-prediction'
    })
  }
})
