const app = getApp()

Page({
  data: {
    users: [],
    originalUsers: [],
    departments: [],
    searchKeyword: '',
    showAddModal: false,
    showEditModal: false,
    showDeleteModal: false,
    deleteUserId: null,
    deleteUserAccount: '',
    newUser: {
      account: '',
      password: '',
      nickname: '',
      departmentIndex: 0,
      departmentName: '',
      departmentId: null,
      roleIndex: 0,
      role: 'user'
    },
    editUser: {
      id: null,
      account: '',
      nickname: '',
      departmentIndex: 0,
      departmentName: '',
      departmentId: null,
      roleIndex: 0,
      role: 'user'
    }
  },
  
  onLoad() {
    // 检查登录状态
    if (!app.globalData.isLoggedIn) {
      wx.redirectTo({
        url: '/pages/login/login'
      })
      return
    }
    
    // 检查管理员权限
    this.checkAdminPermission()
  },
  
  onShow() {
    // 页面显示时加载数据
    if (app.globalData.isLoggedIn) {
      this.loadData()
    }
  },
  
  // 检查管理员权限
  checkAdminPermission() {
    app.request({
      url: '/api/user/info',
      method: 'GET'
    }).then(res => {
      if (res.code === 200) {
        if (res.data.role !== 'admin') {
          wx.showToast({
            title: '无管理员权限',
            icon: 'none'
          })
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
      wx.redirectTo({
        url: '/pages/settings/settings'
      })
    })
  },
  
  // 加载数据
  loadData() {
    // 显示加载动画
    wx.showLoading({
      title: '加载中...'
    })
    
    // 并行加载用户和科室数据
    Promise.all([
      this.getUsers(),
      this.getDepartments()
    ]).then(() => {
      wx.hideLoading()
    }).catch(err => {
      wx.hideLoading()
      console.error('加载数据失败', err)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    })
  },
  
  // 获取用户列表
  getUsers() {
    return new Promise((resolve, reject) => {
      app.request({
        url: '/api/admin/users',
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            users: res.data,
            originalUsers: res.data // 保存原始用户列表用于搜索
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
  
  // 获取科室列表
  getDepartments() {
    return new Promise((resolve, reject) => {
      app.request({
        url: '/api/departments',
        method: 'GET'
      }).then(res => {
        if (res.code === 200) {
          this.setData({
            departments: res.data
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
  
  // 搜索输入
  bindSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
    // 执行搜索
    this.searchUsers()
  },
  
  // 搜索用户
  searchUsers() {
    const keyword = this.data.searchKeyword
    const originalUsers = this.data.originalUsers || this.data.users
    
    if (!keyword) {
      // 清空搜索关键词时，显示所有用户
      this.setData({
        users: originalUsers
      })
      return
    }
    
    // 根据关键词过滤用户
    const filteredUsers = originalUsers.filter(user => {
      return user.account.includes(keyword) || 
             user.nickname.includes(keyword) ||
             (user.department_name && user.department_name.includes(keyword))
    })
    
    this.setData({
      users: filteredUsers
    })
  },
  
  // 显示新增用户弹窗
  showAddUserModal() {
    this.setData({
      showAddModal: true,
      newUser: {
        account: '',
        password: '',
        nickname: '',
        departmentIndex: 0,
        departmentName: '',
        departmentId: null,
        roleIndex: 0,
        role: 'user'
      }
    })
  },
  
  // 关闭新增用户弹窗
  closeAddUserModal() {
    this.setData({
      showAddModal: false
    })
  },
  
  // 显示编辑用户弹窗
  showEditUserModal(e) {
    const userId = e.currentTarget.dataset.userId
    const user = this.data.users.find(u => u.id === userId)
    if (user) {
      // 找到用户所在科室的索引
      const departmentIndex = this.data.departments.findIndex(d => d.id === user.department_id) || 0
      const departmentName = departmentIndex >= 0 ? this.data.departments[departmentIndex].name : ''
      
      this.setData({
        showEditModal: true,
        editUser: {
          id: user.id,
          account: user.account,
          nickname: user.nickname,
          departmentIndex: departmentIndex,
          departmentName: departmentName,
          departmentId: user.department_id,
          roleIndex: user.role === 'admin' ? 1 : 0,
          role: user.role
        }
      })
    }
  },
  
  // 关闭编辑用户弹窗
  closeEditUserModal() {
    this.setData({
      showEditModal: false
    })
  },
  
  // 新增用户输入
  bindNewUserInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`newUser.${field}`]: value
    })
  },
  
  // 新增用户科室选择
  bindNewUserDepartmentChange(e) {
    const index = e.detail.value
    const department = this.data.departments[index]
    this.setData({
      'newUser.departmentIndex': index,
      'newUser.departmentName': department.name,
      'newUser.departmentId': department.id
    })
  },
  
  // 新增用户角色选择
  bindNewUserRoleChange(e) {
    const index = e.detail.value
    this.setData({
      'newUser.roleIndex': index,
      'newUser.role': index === 0 ? 'user' : 'admin'
    })
  },
  
  // 编辑用户输入
  bindEditUserInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`editUser.${field}`]: value
    })
  },
  
  // 编辑用户科室选择
  bindEditUserDepartmentChange(e) {
    const index = e.detail.value
    const department = this.data.departments[index]
    this.setData({
      'editUser.departmentIndex': index,
      'editUser.departmentName': department.name,
      'editUser.departmentId': department.id
    })
  },
  
  // 编辑用户角色选择
  bindEditUserRoleChange(e) {
    const index = e.detail.value
    this.setData({
      'editUser.roleIndex': index,
      'editUser.role': index === 0 ? 'user' : 'admin'
    })
  },
  
  // 新增用户
  addUser() {
    const { account, password, nickname, departmentId, role } = this.data.newUser
    
    if (!account || !password || !nickname) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }
    
    // 显示加载动画
    wx.showLoading({
      title: '添加中...'
    })
    
    app.request({
      url: '/api/admin/users',
      method: 'POST',
      data: {
        account,
        password,
        nickname,
        department_id: departmentId,
        role
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '添加成功',
          icon: 'success'
        })
        this.closeAddUserModal()
        this.getUsers()
      } else {
        wx.showToast({
          title: res.message || '添加失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('添加用户失败', err)
      wx.showToast({
        title: '添加失败，请检查网络',
        icon: 'none'
      })
    })
  },
  
  // 更新用户
  updateUser() {
    const { id, nickname, departmentId, role } = this.data.editUser
    
    if (!nickname) {
      wx.showToast({
        title: '请填写昵称',
        icon: 'none'
      })
      return
    }
    
    // 显示加载动画
    wx.showLoading({
      title: '更新中...'
    })
    
    app.request({
      url: `/api/admin/users/${id}`,
      method: 'PUT',
      data: {
        nickname,
        department_id: departmentId,
        role
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        })
        this.closeEditUserModal()
        this.getUsers()
      } else {
        wx.showToast({
          title: res.message || '更新失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('更新用户失败', err)
      wx.showToast({
        title: '更新失败，请检查网络',
        icon: 'none'
      })
    })
  },
  
  // 显示删除确认弹窗
  showDeleteConfirm(e) {
    const userId = e.currentTarget.dataset.userId
    const userAccount = e.currentTarget.dataset.userAccount
    this.setData({
      showDeleteModal: true,
      deleteUserId: userId,
      deleteUserAccount: userAccount
    })
  },
  
  // 关闭删除确认弹窗
  closeDeleteConfirm() {
    this.setData({
      showDeleteModal: false,
      deleteUserId: null,
      deleteUserAccount: ''
    })
  },
  
  // 删除用户
  deleteUser() {
    const userId = this.data.deleteUserId
    
    // 显示加载动画
    wx.showLoading({
      title: '删除中...'
    })
    
    app.request({
      url: `/api/admin/users/${userId}`,
      method: 'DELETE'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'success'
        })
        this.closeDeleteConfirm()
        this.getUsers()
      } else {
        wx.showToast({
          title: res.message || '删除失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('删除用户失败', err)
      wx.showToast({
        title: '删除失败，请检查网络',
        icon: 'none'
      })
    })
  }
})
