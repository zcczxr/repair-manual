const util = require('../../../utils/util')
const auth = require('../../../utils/auth')

Page({
  data: { keyword: '', results: [], popularCodes: [], userRole: 'guest' },

  onLoad() {
    const app = getApp()
    if (!app.globalData.openid || app.globalData.userStatus !== 'approved') {
      wx.switchTab({ url: '/pages/index/index' }); return
    }
    this.setData({ userRole: auth.getUserRole() })
    this.loadPopular()
  },

  onShow() { if (this.data.keyword) this.doSearch() },

  loadPopular() {
    wx.cloud.callFunction({
      name: 'getDtcCodes', data: { limit: 5 },
      success: res => { this.setData({ popularCodes: res.result.data || [] }) },
      fail: () => {
        this.setData({ popularCodes: [
          { code: 'P0A0D', description: '高压互锁回路故障', severity: '高', projectId: 'EDU3-200' },
          { code: 'P0A1E', description: '电机控制器温度过高', severity: '中', projectId: 'EDU3-200' },
          { code: 'P0562', description: '系统电压过低', severity: '中', projectId: 'MCU-400' }
        ]})
      }
    })
  },

  onInput(e) { this.setData({ keyword: e.detail.value.toUpperCase() }) },

  doSearch() {
    const keyword = this.data.keyword.trim()
    if (!keyword) { util.showToast('请输入故障码'); return }
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getDtcCodes', data: { keyword },
      success: res => { this.setData({ results: res.result.data || [] }) },
      fail: () => {
        this.setData({ results: [
          { _id: 'd1', code: 'P0A0D', description: '高压互锁回路故障', severity: '高', solution: '检查高压互锁回路导通性' },
          { _id: 'd2', code: 'P0A0E', description: '高压互锁回路短路', severity: '高', solution: '检查互锁回路对地短路情况' }
        ]})
      },
      complete: () => util.hideLoading()
    })
  },

  selectCode(e) { this.setData({ keyword: e.currentTarget.dataset.code }, () => this.doSearch()) },
  goResult(e) { wx.navigateTo({ url: '/pages/dtc-query/result/result?id=' + e.currentTarget.dataset.id }) }
})