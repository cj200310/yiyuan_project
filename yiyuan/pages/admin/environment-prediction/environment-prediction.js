const app = getApp()

Page({
  data: {
    modelStatus: 'checking',
    deviceList: [],
    selectedDevice: null,
    selectedSteps: 24,
    stepOptions: ['6', '12', '24', '48', '72'],
    gridLines: [0, 1, 2, 3],
    predictions: [],
    showResult: false,
    tempPoints: [],
    humiPoints: [],
    tempLinePoints: '',
    humiLinePoints: '',
    chartLabels: []
  },

  onLoad: function() {
    var that = this
    that.loadDevices()
    that.checkModelStatus()
  },

  loadDevices: function() {
    var that = this
    app.request({
      url: '/api/devices',
      method: 'GET'
    }).then(function(res) {
      if (res.code === 200) {
        that.setData({
          deviceList: res.data,
          selectedDevice: res.data.length > 0 ? res.data[0] : null
        })
      }
    }).catch(function(err) {
      console.error('获取设备列表失败', err)
    })
  },

  checkModelStatus: function() {
    var that = this
    app.request({
      url: '/api/admin/environment/model-status',
      method: 'GET'
    }).then(function(res) {
      if (res.code === 200) {
        that.setData({
          modelStatus: res.data.model_trained ? 'trained' : 'untrained'
        })
      }
    }).catch(function(err) {
      console.error('获取模型状态失败', err)
      that.setData({
        modelStatus: 'untrained'
      })
    })
  },

  onDeviceChange: function(e) {
    var index = e.detail.value
    this.setData({
      selectedDevice: this.data.deviceList[index]
    })
  },

  onStepChange: function(e) {
    var options = ['6', '12', '24', '48', '72']
    var index = e.detail.value
    this.setData({
      selectedSteps: parseInt(options[index])
    })
  },

  trainModel: function() {
    var that = this
    that.setData({
      modelStatus: 'training'
    })

    var data = that.data.selectedDevice 
      ? { device_id: that.data.selectedDevice.id }
      : {}

    app.request({
      url: '/api/admin/environment/train-model',
      method: 'POST',
      data: data
    }).then(function(res) {
      if (res.code === 200) {
        wx.showToast({
          title: '训练任务已提交',
          icon: 'none'
        })
        var taskId = res.data.task_id
        that.pollTrainingStatus(taskId)
      } else {
        wx.showToast({
          title: res.message || '提交失败',
          icon: 'none'
        })
        that.setData({
          modelStatus: 'untrained'
        })
      }
    }).catch(function(err) {
      console.error('提交训练任务失败', err)
      wx.showToast({
        title: '提交失败',
        icon: 'none'
      })
      that.setData({
        modelStatus: 'untrained'
      })
    })
  },

  pollTrainingStatus: function(taskId) {
    var that = this
    var pollCount = 0
    var maxPolls = 60

    var poll = function() {
      if (pollCount >= maxPolls) {
        wx.showToast({
          title: '训练超时',
          icon: 'none'
        })
        that.setData({
          modelStatus: 'untrained'
        })
        return
      }

      if (!taskId) {
        wx.showToast({
          title: '任务ID无效',
          icon: 'none'
        })
        that.setData({
          modelStatus: 'untrained'
        })
        return
      }

      app.request({
        url: '/api/admin/environment/train-status/' + taskId,
        method: 'GET'
      }).then(function(res) {
        if (res.code === 200) {
          var status = res.data.status
          if (status === 'completed') {
            wx.showToast({
              title: '模型训练成功',
              icon: 'success'
            })
            that.setData({
              modelStatus: 'trained'
            })
          } else if (status === 'failed') {
            wx.showToast({
              title: res.data.message || '训练失败',
              icon: 'none'
            })
            that.setData({
              modelStatus: 'untrained'
            })
          } else {
            pollCount++
            setTimeout(poll, 3000)
          }
        } else {
          wx.showToast({
            title: '查询状态失败',
            icon: 'none'
          })
          that.setData({
            modelStatus: 'untrained'
          })
        }
      }).catch(function(err) {
        console.error('查询训练状态失败', err)
        if (err.statusCode === 404) {
          wx.showToast({
            title: '服务端未就绪',
            icon: 'none'
          })
          that.setData({
            modelStatus: 'untrained'
          })
          return
        }
        pollCount++
        setTimeout(poll, 3000)
      })
    }

    setTimeout(poll, 2000)
  },

  predict: function() {
    var that = this
    if (that.data.modelStatus !== 'trained') {
      wx.showToast({
        title: '请先训练模型',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '预测中...'
    })

    var data = {
      steps: that.data.selectedSteps
    }
    if (that.data.selectedDevice) {
      data.device_id = that.data.selectedDevice.id
    }

    app.request({
      url: '/api/admin/environment/predict',
      method: 'POST',
      data: data
    }).then(function(res) {
      wx.hideLoading()
      if (res.code === 200) {
        that.processPredictions(res.data)
      } else {
        wx.showToast({
          title: res.message || '预测失败',
          icon: 'none'
        })
      }
    }).catch(function(err) {
      wx.hideLoading()
      console.error('预测失败', err)
      wx.showToast({
        title: '预测失败',
        icon: 'none'
      })
    })
  },

  processPredictions: function(data) {
    var predictions = []
    var temps = []
    var humis = []
    for (var i = 0; i < data.temperature.length; i++) {
      var temp = parseFloat(data.temperature[i])
      var humi = parseFloat(data.humidity[i])
      temps.push(temp)
      humis.push(humi)
      predictions.push({
        time: data.timestamps[i],
        temp: temp.toFixed(1),
        humi: humi.toFixed(1)
      })
    }

    var tempMin = Math.floor(Math.min.apply(null, temps)) - 2
    var tempMax = Math.ceil(Math.max.apply(null, temps)) + 2
    var humiMin = Math.floor(Math.min.apply(null, humis)) - 5
    var humiMax = Math.ceil(Math.max.apply(null, humis)) + 5

    var tempYLabels = []
    var humiYLabels = []
    for (var i = 4; i >= 0; i--) {
      tempYLabels.push(Math.round(tempMin + (tempMax - tempMin) * i / 4))
      humiYLabels.push(Math.round(humiMin + (humiMax - humiMin) * i / 4))
    }

    var tempPoints = []
    var humiPoints = []
    var tempLinePoints = []
    var humiLinePoints = []
    for (var i = 0; i < predictions.length; i++) {
      var x = (i / (predictions.length - 1)) * 100
      var tempY = 100 - ((temps[i] - tempMin) / (tempMax - tempMin)) * 85
      var humiY = 100 - ((humis[i] - humiMin) / (humiMax - humiMin)) * 85
      tempPoints.push({ x: x, y: tempY, value: temps[i].toFixed(1) })
      humiPoints.push({ x: x, y: humiY, value: humis[i].toFixed(1) })
      tempLinePoints.push(x + ',' + tempY)
      humiLinePoints.push(x + ',' + humiY)
    }

    var chartLabels = []
    var step = Math.ceil(predictions.length / 5)
    for (var i = 0; i < predictions.length; i += step) {
      var time = predictions[i].time
      chartLabels.push(time.substring(11, 16))
    }

    this.setData({
      predictions: predictions,
      showResult: true,
      tempPoints: tempPoints,
      humiPoints: humiPoints,
      tempLinePoints: tempLinePoints.join(' '),
      humiLinePoints: humiLinePoints.join(' '),
      chartLabels: chartLabels,
      tempYLabels: tempYLabels,
      humiYLabels: humiYLabels
    })
  },

  goBack: function() {
    wx.navigateBack()
  }
})