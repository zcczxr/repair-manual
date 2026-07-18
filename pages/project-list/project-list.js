const util = require('../../utils/util')
const auth = require('../../utils/auth')

Page({
  data: { projects: [], filterType: '' },

  onLoad(options) {
    const app = getApp()
    if (!app.globalData.openid || app.globalData.userStatus !== 'approved') {
      wx.switchTab({ url: '/pages/index/index' }); return
    }
    if (options.id) wx.navigateTo({ url: '/pages/repair-guide/list/list?projectId=' + options.id })
    this.loadProjects()
  },

  onShow() { this.loadProjects() },

  loadProjects() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getProjects', data: { type: this.data.filterType || undefined },
      success: res => { this.setData({ projects: res.result.data || [] }) },
      fail: () => {
        this.setData({ projects: [
          { projectId: 'edu3-200', name: 'EDU Gen3 200kW', code: 'EDU3-200', type: '多合一', description: '第三代电驱系统' },
          { projectId: 'mcu-400', name: 'MCU 400V 平台', code: 'MCU-400', type: '电机控制器', description: '400V电压平台' }
        ]})
      },
      complete: () => util.hideLoading()
    })
  },

  filterByType(e) { this.setData({ filterType: e.currentTarget.dataset.type }, () => this.loadProjects()) },
  goProject(e) { wx.navigateTo({ url: '/pages/repair-guide/list/list?projectId=' + e.currentTarget.dataset.id }) }
})