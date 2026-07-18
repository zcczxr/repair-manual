App({
  globalData: {
    userInfo: null,
    openid: '',
    isAdmin: false,
    userRole: 'guest',
    userStatus: '',
    cloudAvailable: false
  },
  onLaunch() {
    if (typeof wx.cloud !== 'undefined' && wx.cloud) {
      try {
        wx.cloud.init({ env: 'your_cloud_env_id', traceUser: true })
        this.globalData.cloudAvailable = true
      } catch(e) {}
    }
    this.autoLogin()
  },
  autoLogin() {
    const token = wx.getStorageSync('token')
    if (token) {
      wx.cloud.callFunction({
        name: 'login',
        success: res => {
          const d = res.result
          this.globalData.openid = d.openid
          this.globalData.isAdmin = d.isAdmin
          this.globalData.userRole = d.role || 'station'
          this.globalData.userStatus = d.status || 'pending'
          this.globalData.userData = d.userData || null
          if (d.userInfo) this.globalData.userInfo = d.userInfo
        }
      })
    }
  }
})