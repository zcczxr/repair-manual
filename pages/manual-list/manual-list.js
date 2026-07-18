const util = require('../../utils/util')
const auth = require('../../utils/auth')

Page({
  data: { keyword: '', filterCat: '', manuals: [], userRole: 'guest' },

  onLoad() {
    const app = getApp()
    if (!app.globalData.openid) { wx.switchTab({ url: '/pages/index/index' }); return }
    if (app.globalData.userStatus !== 'approved') { wx.switchTab({ url: '/pages/index/index' }); return }
    this.setData({ userRole: auth.getUserRole() })
    this.loadManuals()
  },

  onShow() {
    if (this.data.manuals.length === 0 && getApp().globalData.openid) this.loadManuals()
  },

  loadManuals() {
    util.showLoading()
    const role = this.data.userRole
    wx.cloud.callFunction({
      name: 'getFiles', data: {},
      success: res => {
        let list = res.result.data || []
        if (role === 'station') list = list.filter(m => m.category !== '电路图')
        this.setData({ manuals: list })
      },
      fail: () => {
        const list = [
          { fileId: 'm1', name: 'EDU Gen3 200kW 维修手册', category: '维修手册', projectId: 'EDU3-200', createTime: '2026-07-15' },
          { fileId: 'm2', name: 'MCU 400V 电路图 V2.0', category: '电路图', projectId: 'MCU-400', createTime: '2026-07-14' },
          { fileId: 'm3', name: '高压互锁故障排查指南', category: '维修手册', projectId: 'EDU3-200', createTime: '2026-07-13' }
        ]
        this.setData({ manuals: role === 'station' ? list.filter(m => m.category !== '电路图') : list })
      },
      complete: () => util.hideLoading()
    })
  },

  onInput(e) { this.setData({ keyword: e.detail.value }) },
  doSearch() { this.loadManuals() },

  filterByCat(e) {
    this.setData({ filterCat: e.currentTarget.dataset.cat }, () => this.loadManuals())
  },

  previewManual(e) {
    const url = e.currentTarget.dataset.url
    if (url) {
      wx.showLoading({ title: '加载中...' })
      wx.downloadFile({
        url, success: res => { wx.hideLoading(); wx.openDocument({ filePath: res.tempFilePath, showMenu: true }) },
        fail: () => { wx.hideLoading(); util.showToast('预览功能需接入云存储') }
      })
    } else { util.showToast('文件暂不可预览') }
  }
})