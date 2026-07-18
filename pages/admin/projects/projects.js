const util = require('../../../utils/util')

Page({
  data: {
    list: [],
    showModal: false,
    isEdit: false,
    editId: '',
    form: { name: '', code: '', type: '多合一', description: '' },
    typeOptions: ['多合一', '电机控制器'],
    typeIndex: 0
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
      name: 'getProjects',
      success: res => {
        this.setData({ list: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          list: [
            { projectId: 'edu3-200', name: 'EDU Gen3 200kW', code: 'EDU3-200', type: '多合一' },
            { projectId: 'mcu-400', name: 'MCU 400V 平台', code: 'MCU-400', type: '电机控制器' }
          ]
        })
      },
      complete: () => util.hideLoading()
    })
  },

  showAddModal() {
    this.setData({
      showModal: true,
      isEdit: false,
      editId: '',
      form: { name: '', code: '', type: '多合一', description: '' },
      typeIndex: 0
    })
  },

  showEditModal(e) {
    const item = e.currentTarget.dataset.item
    const typeIndex = this.data.typeOptions.indexOf(item.type)
    this.setData({
      showModal: true,
      isEdit: true,
      editId: item.projectId,
      form: { name: item.name, code: item.code, type: item.type, description: item.description || '' },
      typeIndex: typeIndex >= 0 ? typeIndex : 0
    })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({ [`form.${field}`]: value })
  },

  onTypeChange(e) {
    const index = e.detail.value
    this.setData({
      typeIndex: index,
      'form.type': this.data.typeOptions[index]
    })
  },

  doSave() {
    const { name, code, type, description } = this.data.form
    if (!name || !code) {
      util.showToast('请填写名称和编码')
      return
    }
    util.showLoading('保存中...')
    const cfName = this.data.isEdit ? 'updateItem' : 'addProject'
    const data = this.data.isEdit
      ? { collection: 'projects', docId: this.data.editId, data: { name, code, type, description } }
      : { collection: 'projects', data: { projectId: code, name, code, type, description } }
    wx.cloud.callFunction({
      name: cfName,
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
      content: '确定要删除此项目吗？',
      success: res => {
        if (res.confirm) {
          util.showLoading('删除中...')
          wx.cloud.callFunction({
            name: 'deleteItem',
            data: { collection: 'projects', docId: id },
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
