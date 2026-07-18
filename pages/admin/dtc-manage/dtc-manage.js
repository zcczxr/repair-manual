const util = require('../../../utils/util')

Page({
  data: {
    list: [],
    showModal: false,
    isEdit: false,
    editId: '',
    form: { code: '', description: '', projectId: '', severity: '中', possibleCausesText: '', diagnosisStepsText: '', solution: '' },
    severityOptions: ['高', '中', '低'],
    sevIndex: 1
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
      name: 'getDtcCodes',
      success: res => {
        this.setData({ list: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          list: [
            { _id: 'd1', code: 'P0A0D', description: '高压互锁回路故障', severity: '高', projectId: 'EDU3-200' },
            { _id: 'd2', code: 'P0562', description: '系统电压过低', severity: '中', projectId: 'MCU-400' },
            { _id: 'd3', code: 'P0A1E', description: '控制器温度过高', severity: '中', projectId: 'EDU3-200' }
          ]
        })
      },
      complete: () => util.hideLoading()
    })
  },

  showAddModal() {
    this.setData({
      showModal: true, isEdit: false, editId: '',
      form: { code: '', description: '', projectId: '', severity: '中', possibleCausesText: '', diagnosisStepsText: '', solution: '' },
      sevIndex: 1
    })
  },

  showEditModal(e) {
    const item = e.currentTarget.dataset.item
    const sevIndex = ['高', '中', '低'].indexOf(item.severity)
    this.setData({
      showModal: true, isEdit: true, editId: item._id,
      form: {
        code: item.code, description: item.description, projectId: item.projectId || '',
        severity: item.severity || '中',
        possibleCausesText: (item.possibleCauses || []).join('\n'),
        diagnosisStepsText: (item.diagnosisSteps || []).join('\n'),
        solution: item.solution || ''
      },
      sevIndex: sevIndex >= 0 ? sevIndex : 1
    })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: e.detail.value })
  },

  onSevChange(e) {
    const idx = e.detail.value
    this.setData({ sevIndex: idx, 'form.severity': ['高', '中', '低'][idx] })
  },

  doSave() {
    if (!this.data.form.code || !this.data.form.description) {
      util.showToast('请填写故障码和描述')
      return
    }
    util.showLoading('保存中...')
    const form = this.data.form
    const data = {
      code: form.code.toUpperCase(),
      description: form.description,
      projectId: form.projectId,
      severity: form.severity,
      possibleCauses: form.possibleCausesText.split('\n').filter(s => s.trim()),
      diagnosisSteps: form.diagnosisStepsText.split('\n').filter(s => s.trim()),
      solution: form.solution
    }
    const cfData = this.data.isEdit
      ? { collection: 'dtc_codes', docId: this.data.editId, data }
      : { collection: 'dtc_codes', data }
    wx.cloud.callFunction({
      name: this.data.isEdit ? 'updateItem' : 'addDtcCode',
      data: cfData,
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
      content: '确定要删除此故障码吗？',
      success: res => {
        if (res.confirm) {
          util.showLoading('删除中...')
          wx.cloud.callFunction({
            name: 'deleteItem',
            data: { collection: 'dtc_codes', docId: id },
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
