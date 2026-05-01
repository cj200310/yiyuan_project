const app = getApp()

Page({
  data: {
    devices: [],
    departments: [],
    searchKeyword: '',
    filterStatus: '',
    showModal: false,
    isEdit: false,
    deleteDeviceId: null,
    showDeleteModal: false,
    formData: {
      id: null,
      device_id: '',
      name: '',
      department_id: null,
      department_index: 0,
      department_name: '',
      ip_address: '',
      port: ''
    }
  },
  
  onLoad() {
    this.loadDevices()
    this.loadDepartments()
  },
  
  onShow() {
    this.loadDevices()
  },
  
  // 加载设备列表
  loadDevices() {
    wx.showLoading({ title: '加载中...' })
    
    app.request({
      url: '/api/admin/devices',
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        this.setData({ devices: res.data })
        this.filterDevices()
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('加载设备列表失败:', err)
    })
  },
  
  // 加载科室列表
  loadDepartments() {
    app.request({
      url: '/api/departments',
      method: 'GET'
    }).then(res => {
      if (res.code === 200) {
        this.setData({ departments: res.data })
      }
    }).catch(err => {
      console.error('加载科室列表失败:', err)
    })
  },
  
  // 搜索输入
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value })
    this.filterDevices()
  },
  
  // 搜索
  onSearch() {
    this.filterDevices()
  },
  
  // 过滤设备列表
  filterDevices() {
    const { devices, searchKeyword, filterStatus } = this.data
    
    let filtered = devices
    
    // 按关键词搜索
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      filtered = filtered.filter(item => 
        item.device_id.toLowerCase().includes(keyword) ||
        item.name.toLowerCase().includes(keyword)
      )
    }
    
    // 按状态筛选
    if (filterStatus) {
      filtered = filtered.filter(item => item.status === filterStatus)
    }
    
    this.setData({ filteredDevices: filtered })
  },
  
  // 设置筛选状态
  onFilterTap(e) {
    const status = e.currentTarget.dataset.status
    this.setData({ filterStatus: status })
    this.loadDevices()
  },
  
  // 显示添加弹窗
  showAddModal() {
    this.setData({
      showModal: true,
      isEdit: false,
      formData: {
        id: null,
        device_id: '',
        name: '',
        department_id: null,
        department_index: 0,
        department_name: '',
        ip_address: '',
        port: ''
      }
    })
  },
  
  // 显示编辑弹窗
  showEditModal(e) {
    const device = e.currentTarget.dataset.device
    const deptIndex = this.data.departments.findIndex(d => d.id === device.department_id)
    
    this.setData({
      showModal: true,
      isEdit: true,
      formData: {
        id: device.id,
        device_id: device.device_id,
        name: device.name,
        department_id: device.department_id,
        department_index: deptIndex >= 0 ? deptIndex : 0,
        department_name: device.department_name || '',
        ip_address: device.ip_address || '',
        port: device.port ? device.port.toString() : ''
      }
    })
  },
  
  // 隐藏弹窗
  hideModal() {
    this.setData({ showModal: false })
  },
  
  // 阻止事件冒泡
  stopPropagation() {},
  
  // 表单输入
  onFormInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`formData.${field}`]: e.detail.value
    })
  },
  
  // 科室选择
  onDepartmentChange(e) {
    const index = parseInt(e.detail.value)
    const dept = this.data.departments[index]
    
    this.setData({
      'formData.department_index': index,
      'formData.department_id': dept.id,
      'formData.department_name': dept.name
    })
  },
  
  // 保存设备
  saveDevice() {
    const { formData } = this.data
    
    if (!formData.device_id) {
      wx.showToast({ title: '请输入设备编号', icon: 'none' })
      return
    }
    
    if (!formData.name) {
      wx.showToast({ title: '请输入设备名称', icon: 'none' })
      return
    }
    
    if (!formData.department_id) {
      wx.showToast({ title: '请选择所属科室', icon: 'none' })
      return
    }
    
    const url = this.data.isEdit ? `/api/admin/devices/${formData.id}` : '/api/admin/devices'
    const method = this.data.isEdit ? 'PUT' : 'POST'
    
    const data = {
      device_id: formData.device_id,
      name: formData.name,
      department_id: formData.department_id,
      ip_address: formData.ip_address,
      port: formData.port ? parseInt(formData.port) : null
    }
    
    wx.showLoading({ title: '保存中...' })
    
    app.request({ url, method, data }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({
          title: this.data.isEdit ? '修改成功' : '添加成功',
          icon: 'success'
        })
        this.hideModal()
        this.loadDevices()
      } else {
        wx.showToast({ title: res.message || '保存失败', icon: 'none' })
      }
    }).catch(err => {
      wx.hideLoading()
      wx.showToast({ title: '保存失败', icon: 'none' })
    })
  },
  
  // 显示删除确认
  showDeleteConfirm(e) {
    this.setData({
      showDeleteModal: true,
      deleteDeviceId: e.currentTarget.dataset.deviceId
    })
  },
  
  // 隐藏删除确认
  hideDeleteModal() {
    this.setData({ showDeleteModal: false })
  },
  
  // 确认删除
  confirmDelete() {
    wx.showLoading({ title: '删除中...' })
    
    app.request({
      url: `/api/admin/devices/${this.data.deleteDeviceId}`,
      method: 'DELETE'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        wx.showToast({ title: '删除成功', icon: 'success' })
        this.hideDeleteModal()
        this.loadDevices()
      } else {
        wx.showToast({ title: res.message || '删除失败', icon: 'none' })
      }
    }).catch(err => {
      wx.hideLoading()
      wx.showToast({ title: '删除失败', icon: 'none' })
    })
  }
})