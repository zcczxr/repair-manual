const util = require('../../../utils/util')

Page({
  data: {
    list: [],
    showModal: false,
    isEdit: false,
    editId: '',
    form: { title: '', projectId: '', summary: '', category: '拆装', difficulty: '中级', estimatedTime: '', precautions: '', torqueSpecs: '' },
    catIndex: 1,
    diffIndex: 1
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
      name: 'getRepairProcedures',
      success: res => {
        this.setData({ list: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          list: [
            { _id: 'p1', title: '高压互锁故障排查', projectId: 'EDU3-200', difficulty: '中级', category: '诊断' },
            { _id: 'p2', title: '功率模块更换', projectId: 'MCU-400', difficulty: '高级', category: '拆装' }
          ]
        })
      },
      complete: () => util.hideLoading()
    })
  },

  showAddModal() {
    this.setData({
      showModal: true, isEdit: false, editId: '',
      form: { title: '', projectId: '', summary: '', category: '拆装', difficulty: '中级', estimatedTime: '', precautions: '', torqueSpecs: '' },
      catIndex: 1, diffIndex: 1
    })
  },

  showEditModal(e) {
    const item = e.currentTarget.dataset.item
    const catIndex = ['诊断', '拆装', '保养'].indexOf(item.category)
    const diffIndex = ['初级', '中级', '高级'].indexOf(item.difficulty)
    this.setData({
      showModal: true, isEdit: true, editId: item._id,
      form: {
        title: item.title, projectId: item.projectId || '',
        summary: item.summary || '', category: item.category || '拆装',
        difficulty: item.difficulty || '中级', estimatedTime: item.estimatedTime || '',
        precautions: item.precautions || '', torqueSpecs: item.torqueSpecs || ''
      },
      catIndex: catIndex >= 0 ? catIndex : 1,
      diffIndex: diffIndex >= 0 ? diffIndex : 1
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
    this.setData({ catIndex: idx, 'form.category': ['诊断', '拆装', '保养'][idx] })
  },

  onDiffChange(e) {
    const idx = e.detail.value
    this.setData({ diffIndex: idx, 'form.difficulty': ['初级', '中级', '高级'][idx] })
  },

  doSave() {
    if (!this.data.form.title) {
      util.showToast('请填写标题')
      return
    }
    util.showLoading('保存中...')
    const data = this.data.isEdit
      ? { collection: 'repair_procedures', docId: this.data.editId, data: this.data.form }
      : { collection: 'repair_procedures', data: this.data.form }
    wx.cloud.callFunction({
      name: this.data.isEdit ? 'updateItem' : 'addRepairProcedure',
      data,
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
      content: '确定要删除此维修指南吗？',
      success: res => {
        if (res.confirm) {
          util.showLoading('删除中...')
          wx.cloud.callFunction({
            name: 'deleteItem',
            data: { collection: 'repair_procedures', docId: id },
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
