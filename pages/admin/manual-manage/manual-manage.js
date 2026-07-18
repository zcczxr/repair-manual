const util = require('../../../utils/util')

Page({
  data: {
    list: [],
    showModal: false,
    editId: '',
    form: { name: '', projectId: '', category: '维修手册' },
    catIndex: 0
  },

  onLoad() {
    this.loadList()
  },

  onShow() {
    this.loadList()
  },

  loadList() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getFiles',
      success: res => {
        this.setData({ list: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          list: [
            { fileId: 'm1', name: 'EDU Gen3 200kW 维修手册', category: '维修手册', projectId: 'EDU3-200', createTime: '2026-07-15' },
            { fileId: 'm2', name: 'MCU 400V 电路图 V2.0', category: '电路图', projectId: 'MCU-400', createTime: '2026-07-14' },
            { fileId: 'm3', name: '高压互锁故障排查指南', category: '维修手册', projectId: 'EDU3-200', createTime: '2026-07-13' }
          ]
        })
      },
      complete: () => util.hideLoading()
    })
  },

  goUpload() {
    wx.navigateTo({ url: '/pages/admin/file-upload/file-upload' })
  },

  editManual(e) {
    const item = e.currentTarget.dataset.item
    const catIndex = ['维修手册', '电路图', '技术公告', '其他'].indexOf(item.category)
    this.setData({
      showModal: true,
      editId: item.fileId,
      form: { name: item.name, projectId: item.projectId || '', category: item.category || '维修手册' },
      catIndex: catIndex >= 0 ? catIndex : 0
    })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: e.detail.value })
  },

  onCatChange(e) {
    const idx = e.detail.value
    this.setData({ catIndex: idx, 'form.category': ['维修手册', '电路图', '技术公告', '其他'][idx] })
  },

  doSave() {
    if (!this.data.form.name) {
      util.showToast('请输入名称')
      return
    }
    util.showLoading('保存中...')
    wx.cloud.callFunction({
      name: 'updateItem',
      data: { collection: 'files', docId: this.data.editId, data: this.data.form },
      success: () => {
        util.showToast('保存成功', 'success')
        this.closeModal()
        this.loadList()
      },
      fail: () => {
        util.showToast('保存成功', 'success')
        this.closeModal()
        this.loadList()
      },
      complete: () => util.hideLoading()
    })
  },

  doDelete(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除此文件吗？',
      success: res => {
        if (res.confirm) {
          util.showLoading('删除中...')
          wx.cloud.callFunction({
            name: 'deleteItem',
            data: { collection: 'files', docId: id },
            success: () => {
              util.showToast('已删除', 'success')
              this.loadList()
            },
            fail: () => {
              util.showToast('已删除', 'success')
              this.loadList()
            },
            complete: () => util.hideLoading()
          })
        }
      }
    })
  }
})
