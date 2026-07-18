const util = require('../../../utils/util')

Page({
  data: {
    dtcId: '',
    dtc: null,
    isFav: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ dtcId: options.id }, () => {
        this.loadDetail()
      })
    }
  },

  loadDetail() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getDtcCodes',
      data: { dtcId: this.data.dtcId },
      success: res => {
        const data = res.result.data || []
        if (data.length > 0) {
          this.setData({ dtc: data[0] })
        }
      },
      fail: () => {
        this.setData({
          dtc: {
            _id: this.data.dtcId,
            code: 'P0A0D',
            description: '高压互锁回路故障',
            severity: '高',
            dtcType: '高压系统',
            projectId: 'EDU3-200',
            possibleCauses: [
              '高压连接器未完全插入',
              '互锁回路导线断开',
              '互锁回路接口端子损坏',
              '控制器内部互锁电路故障'
            ],
            diagnosisSteps: [
              '连接诊断仪读取冻结帧数据',
              '检查所有高压连接器是否安装到位',
              '使用万用表测量互锁回路导通性',
              '逐段排查找到断开点'
            ],
            solution: '修复或更换故障部件后，清除故障码并路试确认系统恢复正常。',
            relatedProcedures: [
              { _id: 'p1', title: '高压互锁故障排查' }
            ]
          }
        })
      },
      complete: () => util.hideLoading()
    })
  },

  toggleFav() {
    const app = getApp()
    if (!app.globalData.openid) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    this.setData({ isFav: !this.data.isFav })
    util.showToast(this.data.isFav ? '已收藏' : '已取消收藏', 'success')
  },

  goGuide(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/repair-guide/detail/detail?id=${id}` })
  }
})
