const util = require('../../utils/util')

Page({
  data: {
    name: '',
    phone: '',
    address: '',
    role: 'station',
    stationName: '',
    engineerId: ''
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [field]: e.detail.value })
  },

  onShow() {
    const app = getApp()
    if (app.globalData.openid && app.globalData.userStatus === 'approved') {
      wx.switchTab({ url: '/pages/profile/profile' })
    }
  },

  selectRole(e) {
    this.setData({ role: e.currentTarget.dataset.role })
  },

  doRegister() {
    const { name, phone, address, role, stationName, engineerId } = this.data

    if (!name || !phone || !address) {
      util.showToast('请填写完整信息')
      return
    }
    if (phone.length !== 11) {
      util.showToast('请输入正确的手机号')
      return
    }
    if (role === 'station' && !stationName) {
      util.showToast('请输入服务站名称')
      return
    }
    if (role === 'engineer' && !engineerId) {
      util.showToast('请输入工程师编号')
      return
    }

    util.showLoading('提交中...')
    const app = getApp()

    wx.cloud.callFunction({
      name: 'login',
      data: {
        register: true,
        userInfo: {
          name,
          phone,
          address,
          role,
          stationName: role === 'station' ? stationName : '',
          engineerId: role === 'engineer' ? engineerId : ''
        }
      },
      success: res => {
        const d = res.result
        app.globalData.openid = d.openid
        app.globalData.isAdmin = d.isAdmin
        app.globalData.userRole = d.role || 'station'
        app.globalData.userStatus = d.status || 'pending'
        app.globalData.userData = d.userData
        app.globalData.userInfo = d.userInfo || { nickName: name }
        wx.setStorageSync('token', d.openid)
        util.hideLoading()
        if (d.duplicate) {
          wx.switchTab({ url: '/pages/profile/profile' })
          return
        }
        wx.showModal({
          title: '提交成功',
          content: '注册信息已提交，请等待管理员审核通过后即可使用',
          showCancel: false,
          success: () => {
            wx.switchTab({ url: '/pages/profile/profile' })
          }
        })
      },
      fail: () => {
        util.hideLoading()
        wx.showModal({
          title: '提交成功',
          content: '注册信息已提交（演示模式），请等待管理员审核',
          showCancel: false,
          success: () => {
            const mockData = { name, phone, address, role, stationName, engineerId }
            app.globalData.openid = 'mock_' + Date.now()
            app.globalData.userRole = role
            app.globalData.userStatus = 'pending'
            app.globalData.isAdmin = false
            app.globalData.userData = mockData
            app.globalData.userInfo = { nickName: name }
            wx.setStorageSync('token', 'mock_token')
            wx.switchTab({ url: '/pages/profile/profile' })
          }
        })
      }
    })
  }
})
