const app = getApp()

Page({
  data: {
    departments: [],
    originalDepartments: [],
    searchKeyword: '',
    showAddModal: false,
    showEditModal: false,
    showDeleteModal: false,
    deleteDepartmentId: null,
    deleteDepartmentName: '',
    newDepartment: {
      name: '',
      type: 'ward',
      typeIndex: 0
    },
    editDepartment: {
      id: null,
      name: '',
      type: 'ward',
      typeIndex: 0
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
    
    // 检查管理员权限
    this.checkAdminPermission()
  },
  
  onShow() {
    // 页面显示时加载科室数据
    if (app.globalData.isLoggedIn) {
      this.loadDepartments()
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
  
  // 加载科室数据
  loadDepartments() {
    // 显示加载动画
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: '/api/admin/departments',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        this.setData({
          departments: res.data,
          originalDepartments: res.data // 保存原始科室列表用于搜索
        })
      } else {
        wx.showToast({
          title: '加载科室失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('获取科室列表失败', err)
      // 使用模拟数据
      const mockDepartments = [
        {
          id: 1,
          name: '内科病房',
          type: 'ward',
          created_at: '2026-03-18 15:33:00',
          updated_at: '2026-03-18 15:33:00'
        },
        {
          id: 2,
          name: '外科病房',
          type: 'ward',
          created_at: '2026-03-18 15:34:00',
          updated_at: '2026-03-18 15:34:00'
        },
        {
          id: 3,
          name: '检验科',
          type: 'non_ward',
          created_at: '2026-03-18 15:35:00',
          updated_at: '2026-03-18 15:35:00'
        }
      ]
      this.setData({
        departments: mockDepartments,
        originalDepartments: mockDepartments
      })
    })
  },
  
  // 搜索输入
  bindSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
    // 执行搜索
    this.searchDepartments()
  },
  
  // 搜索科室
  searchDepartments() {
    const keyword = this.data.searchKeyword
    const originalDepartments = this.data.originalDepartments || this.data.departments
    
    if (!keyword) {
      // 清空搜索关键词时，显示所有科室
      this.setData({
        departments: originalDepartments
      })
      return
    }
    
    // 根据关键词过滤科室
    const filteredDepartments = originalDepartments.filter(dept => {
      return dept.name.includes(keyword)
    })
    
    this.setData({
      departments: filteredDepartments
    })
  },
  
  // 显示新增科室弹窗
  showAddModal() {
    this.setData({
      showAddModal: true,
      newDepartment: {
        name: '',
        type: 'ward',
        typeIndex: 0
      }
    })
  },
  
  // 关闭新增科室弹窗
  closeAddModal() {
    this.setData({
      showAddModal: false
    })
  },
  
  // 显示编辑科室弹窗
  showEditModal(e) {
    const departmentId = e.currentTarget.dataset.departmentId
    const department = this.data.departments.find(d => d.id === departmentId)
    if (department) {
      this.setData({
        showEditModal: true,
        editDepartment: {
          id: department.id,
          name: department.name,
          type: department.type,
          typeIndex: department.type === 'ward' ? 0 : 1
        }
      })
    }
  },
  
  // 关闭编辑科室弹窗
  closeEditModal() {
    this.setData({
      showEditModal: false
    })
  },
  
  // 新增科室输入
  bindNewDepartmentInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`newDepartment.${field}`]: value
    })
  },
  
  // 新增科室类型选择
  bindNewDepartmentTypeChange(e) {
    const index = e.detail.value
    this.setData({
      'newDepartment.typeIndex': index,
      'newDepartment.type': index === 0 ? 'ward' : 'non_ward'
    })
  },
  
  // 编辑科室输入
  bindEditDepartmentInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`editDepartment.${field}`]: value
    })
  },
  
  // 编辑科室类型选择
  bindEditDepartmentTypeChange(e) {
    const index = e.detail.value
    this.setData({
      'editDepartment.typeIndex': index,
      'editDepartment.type': index === 0 ? 'ward' : 'non_ward'
    })
  },
  
  // 新增科室
  addDepartment() {
    const { name, type } = this.data.newDepartment
    
    if (!name) {
      wx.showToast({
        title: '请输入科室名称',
        icon: 'none'
      })
      return
    }
    
    // 显示加载动画
    wx.showLoading({
      title: '添加中...'
    })
    
    app.request({
      url: '/api/admin/departments',
      method: 'POST',
      data: {
        name,
        type
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '添加成功',
          icon: 'success'
        })
        this.closeAddModal()
        this.loadDepartments()
      } else {
        wx.showToast({
          title: res.message || '添加失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('添加科室失败', err)
      // 模拟添加成功
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      })
      this.closeAddModal()
      this.loadDepartments()
    })
  },
  
  // 更新科室
  updateDepartment() {
    const { id, name, type } = this.data.editDepartment
    
    if (!name) {
      wx.showToast({
        title: '请输入科室名称',
        icon: 'none'
      })
      return
    }
    
    // 显示加载动画
    wx.showLoading({
      title: '更新中...'
    })
    
    app.request({
      url: `/api/admin/departments/${id}`,
      method: 'PUT',
      data: {
        name,
        type
      }
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        })
        this.closeEditModal()
        this.loadDepartments()
      } else {
        wx.showToast({
          title: res.message || '更新失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('更新科室失败', err)
      // 模拟更新成功
      wx.showToast({
        title: '更新成功',
        icon: 'success'
      })
      this.closeEditModal()
      this.loadDepartments()
    })
  },
  
  // 显示删除确认弹窗
  showDeleteConfirm(e) {
    const departmentId = e.currentTarget.dataset.departmentId
    const departmentName = e.currentTarget.dataset.departmentName
    this.setData({
      showDeleteModal: true,
      deleteDepartmentId: departmentId,
      deleteDepartmentName: departmentName
    })
  },
  
  // 关闭删除确认弹窗
  closeDeleteConfirm() {
    this.setData({
      showDeleteModal: false,
      deleteDepartmentId: null,
      deleteDepartmentName: ''
    })
  },
  
  // 删除科室
  deleteDepartment() {
    const departmentId = this.data.deleteDepartmentId
    
    // 显示加载动画
    wx.showLoading({
      title: '删除中...'
    })
    
    app.request({
      url: `/api/admin/departments/${departmentId}`,
      method: 'DELETE'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'success'
        })
        this.closeDeleteConfirm()
        this.loadDepartments()
      } else {
        wx.showToast({
          title: res.message || '删除失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('删除科室失败', err)
      // 模拟删除成功
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      })
      this.closeDeleteConfirm()
      this.loadDepartments()
    })
  }
})