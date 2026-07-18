const util = require('../../utils/util')

Page({
  data: {
    activeTab: 'procedure',
    list: []
  },

  onShow() {
    const app = getApp()
    if (!app.globalData.openid) { wx.switchTab({ url: '/pages/index/index' }); return }
    this.loadFavorites()
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab }, () => {
      this.loadFavorites()
    })
  },

  loadFavorites() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getFavorites',
      data: { type: this.data.activeTab },
      success: res => {
        this.setData({ list: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          list: [
            { _id: 'f1', title: '高压互锁故障排查', description: '诊断高压互锁回路断开的原因及处理方法', type: 'procedure', createdAt: '2026-07-15' },
            { _id: 'f2', code: 'P0A0D', description: '高压互锁回路故障', type: 'dtc', createdAt: '2026-07-14' }
          ]
        })
      },
      complete: () => util.hideLoading()
    })
  },

  goDetail(e) {
    const item = e.currentTarget.dataset.item
    if (item.type === 'procedure') {
      wx.navigateTo({ url: `/pages/repair-guide/detail/detail?id=${item.itemId}` })
    } else {
      wx.navigateTo({ url: `/pages/dtc-query/result/result?id=${item.itemId}` })
    }
  },

  removeFav(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要取消收藏吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'manageFavorite',
            data: { action: 'remove', favId: id },
            success: () => {
              util.showToast('已取消收藏', 'success')
              this.loadFavorites()
            },
            fail: () => {
              this.loadFavorites()
            }
          })
        }
      }
    })
  }
})
