const util = require('../../utils/util')
const auth = require('../../utils/auth')

Page({
  data: {
    loggedIn: false,
    userName: '未登录',
    userAvatar: '👤',
    isAdmin: false,
    roleName: '游客',
    roleTagClass: 'tag tag-blue',
    status: '',
    favCount: { procedure: 0, dtc: 0 }
  },

  onShow() {
    this.refreshUser()
  },

  refreshUser() {
    const app = getApp()
    const openid = app.globalData.openid
    if (openid) {
      const role = app.globalData.userRole || 'station'
      const status = app.globalData.userStatus || 'pending'
      const roleName = auth.getRoleName(role)
      const isAdmin = app.globalData.isAdmin
      let tagClass = 'tag tag-blue'
      if (role === 'engineer') tagClass = 'tag tag-orange'
      if (role === 'admin') tagClass = 'tag tag-red'
      const userInfo = app.globalData.userData || {}
      this.setData({
        loggedIn: true,
        userName: userInfo.name || app.globalData.userInfo?.nickName || '用户',
        userDisplay: userInfo,
        isAdmin,
        roleName,
        roleTagClass: tagClass,
        status
      })
      if (status === 'approved') this.loadStats()
    } else {
      this.setData({
        loggedIn: false,
        userName: '未登录',
        roleName: '游客',
        roleTagClass: 'tag tag-blue',
        status: ''
      })
    }
  },

  loadStats() {
    wx.cloud.callFunction({
      name: 'getFavorites', data: {},
      success: res => {
        const data = res.result.data || []
        const favCount = { procedure: 0, dtc: 0 }
        data.forEach(f => {
          if (f.type === 'procedure') favCount.procedure++
          else if (f.type === 'dtc') favCount.dtc++
        })
        this.setData({ favCount })
      }
    })
  },

  doLogin() {
    wx.navigateTo({ url: '/pages/register/register' })
  },

  goFavorites() { wx.switchTab({ url: '/pages/favorites/favorites' }) },
  goHistory() { util.showToast('功能开发中') },
  goAdmin() { wx.navigateTo({ url: '/pages/admin/dashboard/dashboard' }) },
  goUserManage() { wx.navigateTo({ url: '/pages/admin/user-manage/user-manage' }) },

  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除本地缓存数据吗？',
      success: res => {
        if (res.confirm) {
          wx.clearStorage()
          util.showToast('已清除', 'success')
        }
      }
    })
  }
})
