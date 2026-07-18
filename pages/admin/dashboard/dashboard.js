const util = require('../../../utils/util')

Page({
  onLoad() {
    const app = getApp()
    if (!app.globalData.isAdmin) {
      wx.showModal({
        title: '权限不足',
        content: '你不是管理员，无法访问此页面',
        showCancel: false,
        success: () => wx.navigateBack()
      })
    }
  },

  goProjects() { wx.navigateTo({ url: '/pages/admin/projects/projects' }) },
  goProcedures() { wx.navigateTo({ url: '/pages/admin/repair-procedures/repair-procedures' }) },
  goManualManage() { wx.navigateTo({ url: '/pages/admin/manual-manage/manual-manage' }) },
  goDtc() { wx.navigateTo({ url: '/pages/admin/dtc-manage/dtc-manage' }) },
  goFileUpload() { wx.navigateTo({ url: '/pages/admin/file-upload/file-upload' }) },
  goUserManage() { wx.navigateTo({ url: '/pages/admin/user-manage/user-manage' }) }
})