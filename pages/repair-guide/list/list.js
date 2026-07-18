const util = require('../../../utils/util')
const auth = require('../../../utils/auth')

Page({
  data: {
    projectId: '', project: null, procedures: [],
    categories: ['全部', '拆装', '诊断', '保养'],
    currentCategory: '全部', userRole: 'guest'
  },

  onLoad(options) {
    const app = getApp()
    if (!app.globalData.openid || app.globalData.userStatus !== 'approved') {
      wx.switchTab({ url: '/pages/index/index' }); return
    }
    this.setData({ userRole: auth.getUserRole() })
    if (options.projectId) {
      this.setData({ projectId: options.projectId }, () => { this.loadProject(); this.loadProcedures() })
    }
  },

  onShow() { if (this.data.projectId) this.loadProcedures() },

  loadProject() {
    wx.cloud.callFunction({
      name: 'getProjects', data: { projectId: this.data.projectId },
      success: res => { const d = res.result.data || []; if (d.length > 0) this.setData({ project: d[0] }) },
      fail: () => { this.setData({ project: { name: 'EDU Gen3 200kW', code: 'EDU3-200' } }) }
    })
  },

  loadProcedures() {
    util.showLoading()
    const role = this.data.userRole
    wx.cloud.callFunction({
      name: 'getRepairProcedures', data: { projectId: this.data.projectId },
      success: res => {
        let list = res.result.data || []
        if (role === 'station') list = list.filter(p => p.difficulty !== '高级')
        this.setData({ procedures: list })
      },
      fail: () => {
        let list = [
          { _id: 'p1', title: '高压互锁故障排查', summary: '诊断高压互锁回路', difficulty: '中级', estimatedTime: '约60分钟', category: '诊断' },
          { _id: 'p2', title: '功率模块更换', summary: 'IGBT模块拆卸与安装', difficulty: '高级', estimatedTime: '约120分钟', category: '拆装' },
          { _id: 'p3', title: '控制器固件升级', summary: '通过诊断工具升级固件', difficulty: '初级', estimatedTime: '约30分钟', category: '保养' }
        ]
        this.setData({ procedures: role === 'station' ? list.filter(p => p.difficulty !== '高级') : list })
      },
      complete: () => util.hideLoading()
    })
  },

  switchCategory(e) { this.setData({ currentCategory: e.currentTarget.dataset.cat }, () => this.loadProcedures()) },
  goDetail(e) { wx.navigateTo({ url: '/pages/repair-guide/detail/detail?id=' + e.currentTarget.dataset.id }) }
})