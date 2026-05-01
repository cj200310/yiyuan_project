const app = getApp()

Page({
  data: {
    account: '',
    password: '',
    departments: [],
    departmentIndex: 0,
    selectedDepartment: '',
    selectedDepartmentId: null
  },
  
  onLoad() {
    // 页面加载时获取科室列表
    this.getDepartments()
  },
  
  // 获取科室列表
  getDepartments() {
    app.request({
      url: '/api/departments',
      method: 'GET'
    }).then(res => {
      if (res.code === 200) {
        this.setData({
          departments: res.data
        })
      }
    }).catch(err => {
      console.error('获取科室列表失败', err)
    })
  },
  
  // 账号输入
  bindAccountInput(e) {
    this.setData({
      account: e.detail.value
    })
  },
  
  // 密码输入
  bindPasswordInput(e) {
    this.setData({
      password: e.detail.value
    })
  },
  
  // 科室选择
  bindDepartmentChange(e) {
    const index = e.detail.value
    const selectedDept = this.data.departments[index]
    this.setData({
      departmentIndex: index,
      selectedDepartment: selectedDept.name,
      selectedDepartmentId: selectedDept.id
    })
  },
  
  // 账号密码登录
  handleLogin() {
    // 检查账号和密码
    if (!this.data.account || !this.data.password) {
      wx.showToast({
        title: '请输入账号和密码',
        icon: 'none'
      })
      return
    }
    
    // 检查是否为管理员账号
    const isAdmin = this.data.account === 'admin'
    
    // 非管理员需要选择科室
    if (!isAdmin && !this.data.selectedDepartmentId) {
      wx.showToast({
        title: '请选择科室',
        icon: 'none'
      })
      return
    }
    
    // 显示加载动画
    wx.showLoading({
      title: '登录中...'
    })
    
    // 准备登录数据
    const loginData = {
      account: this.data.account,
      password: this.data.password
    }
    
    // 非管理员添加科室ID
    if (!isAdmin) {
      loginData.department_id = this.data.selectedDepartmentId
    }
    
    // 调用后端登录接口
    app.request({
      url: '/api/login',
      method: 'POST',
      data: loginData
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        // 保存token和用户信息
        wx.setStorageSync('token', res.data.token)
        app.globalData.userInfo = res.data.user
        app.globalData.isLoggedIn = true
        
        // 跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        })
      } else {
        wx.showToast({
          title: res.message || '登录失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('登录失败', err)
      wx.showToast({
        title: '登录失败，请检查网络',
        icon: 'none'
      })
    })
  }
})
