const util = require('../../utils/util')

Page({
  data: {
    loggedIn: false,
    projects: [],
    recentGuides: []
  },

  onLoad() {
    this.checkLogin()
    this.loadProjects()
    this.loadRecentGuides()
  },

  onShow() {
    this.checkLogin()
    this.loadProjects()
    this.loadRecentGuides()
  },

  checkLogin() {
    const app = getApp()
    this.setData({ loggedIn: !!app.globalData.openid })
  },

  loadProjects() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getProjects',
      success: res => {
        this.setData({ projects: res.result.data || [] })
      },
      fail: () => {
        this.setData({ projects: [
          { projectId: 'edu3-200', name: 'EDU Gen3 200kW', code: 'EDU3-200', type: '多合一' },
          { projectId: 'edu3-150', name: 'EDU Gen3 150kW', code: 'EDU3-150', type: '多合一' },
          { projectId: 'mcu-400', name: 'MCU 400V 平台', code: 'MCU-400', type: '电机控制器' },
          { projectId: 'mcu-800', name: 'MCU 800V 平台', code: 'MCU-800', type: '电机控制器' }
        ]})
      },
      complete: () => util.hideLoading()
    })
  },

  loadRecentGuides() {
    wx.cloud.callFunction({
      name: 'getRepairProcedures',
      data: { limit: 5 },
      success: res => {
        this.setData({ recentGuides: res.result.data || [] })
      },
      fail: () => {
        this.setData({ recentGuides: [
          { _id: '1', title: 'EDU Gen3 200kW 高压互锁故障排查', difficulty: '中级', estimatedTime: '约60分钟' },
          { _id: '2', title: 'MCU 400V 功率模块更换流程', difficulty: '高级', estimatedTime: '约120分钟' },
          { _id: '3', title: '多合一控制器冷却液更换', difficulty: '初级', estimatedTime: '约30分钟' }
        ]})
      }
    })
  },

  goLogin() {
    wx.switchTab({ url: '/pages/profile/profile' })
  },

  goSearch() {
    if (!this.data.loggedIn) { wx.switchTab({ url: '/pages/profile/profile' }); return }
    wx.switchTab({ url: '/pages/manual-list/manual-list' })
  },

  goProjects() {
    wx.navigateTo({ url: '/pages/project-list/project-list' })
  },

  goManualList() {
    if (!this.data.loggedIn) { wx.switchTab({ url: '/pages/profile/profile' }); return }
    wx.switchTab({ url: '/pages/manual-list/manual-list' })
  },

  goProject(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/project-list/project-list?id=${id}` })
  },

  goGuideDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/repair-guide/detail/detail?id=${id}` })
  }
})
