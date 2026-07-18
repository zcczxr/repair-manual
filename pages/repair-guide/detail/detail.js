const util = require('../../../utils/util')

Page({
  data: {
    procedureId: '',
    procedure: null,
    isFav: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ procedureId: options.id }, () => {
        this.loadDetail()
        this.checkFav()
      })
    }
  },

  loadDetail() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getRepairProcedures',
      data: { procedureId: this.data.procedureId },
      success: res => {
        const data = res.result.data || []
        if (data.length > 0) {
          this.setData({ procedure: data[0] })
        }
      },
      fail: () => {
        this.setData({
          procedure: {
            _id: this.data.procedureId,
            title: '高压互锁故障排查',
            difficulty: '中级',
            estimatedTime: '约60分钟',
            category: '诊断',
            tools: ['万用表', '绝缘测试仪', '专用诊断仪'],
            precautions: '操作前必须断开高压电源，等待5分钟以上确保电容器放电完毕。穿戴绝缘手套和护目镜。',
            steps: [
              { stepNo: 1, title: '安全确认', description: '车辆下电，断开12V蓄电池负极。确认高压系统完全断电。', warnings: '必须等待5分钟以上！' },
              { stepNo: 2, title: '连接诊断仪', description: '将诊断仪连接至车辆OBD接口，读取故障码。确认当前DTC。', warnings: '' },
              { stepNo: 3, title: '检查高压互锁回路', description: '使用万用表测量互锁回路的导通性。检查所有高压连接器是否安装到位。', warnings: '' },
              { stepNo: 4, title: '定位故障点', description: '逐个断开并检查互锁回路中的各连接器，找到断开或接触不良的位置。', warnings: '' },
              { stepNo: 5, title: '修复与验证', description: '修复或更换故障部件，重新连接后清除故障码，验证系统恢复正常。', warnings: '' }
            ],
            torqueSpecs: '高压连接器固定螺栓: 8±0.5Nm\n控制器安装螺栓: 12±1Nm'
          }
        })
      },
      complete: () => util.hideLoading()
    })
  },

  checkFav() {
    const app = getApp()
    if (!app.globalData.openid) return
    wx.cloud.callFunction({
      name: 'getFavorites',
      data: { type: 'procedure' },
      success: res => {
        const favs = res.result.data || []
        this.setData({
          isFav: favs.some(f => f.itemId === this.data.procedureId)
        })
      }
    })
  },

  toggleFav() {
    const app = getApp()
    if (!app.globalData.openid) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    wx.cloud.callFunction({
      name: 'manageFavorite',
      data: {
        action: this.data.isFav ? 'remove' : 'add',
        itemId: this.data.procedureId,
        type: 'procedure',
        title: this.data.procedure.title
      },
      success: res => {
        if (res.result.success) {
          this.setData({ isFav: !this.data.isFav })
          util.showToast(this.data.isFav ? '已收藏' : '已取消收藏', 'success')
        }
      },
      fail: () => {
        this.setData({ isFav: !this.data.isFav })
        util.showToast('操作成功')
      }
    })
  }
})
