const app = getApp()

Page({
  data: {
    deviceId: '',
    history: []
  },
  
  onLoad(options) {
    console.log('自动开窗页面参数:', options)
    this.setData({
      deviceId: options.id || ''
    })
    
    this.getAutoWindowHistory()
  },
  
  getAutoWindowHistory() {
    wx.showLoading({
      title: '加载中...'
    })
    
    app.request({
      url: `/api/window/auto-history/${this.data.deviceId}`,
      method: 'GET'
    }).then(res => {
      wx.hideLoading()
      if (res.code === 200) {
        this.setData({
          history: res.data || []
        })
      } else {
        console.log('获取历史记录失败:', res.message)
      }
    }).catch(err => {
      wx.hideLoading()
      console.error('获取历史记录失败:', err)
    })
  }
})