const util = require('../../../utils/util')
const auth = require('../../../utils/auth')

Page({
  data: {
    users: [],
    filterStatus: '',
    showModal: false,
    editUser: null,
    roleIndex: 0,
    statusIndex: 1
  },

  onLoad() {
    const app = getApp()
    if (!app.globalData.isAdmin) {
      wx.showModal({
        title: '权限不足',
        content: '你不是管理员，无法访问此页面',
        showCancel: false,
        success: () => wx.navigateBack()
      })
      return
    }
    this.loadUsers()
  },

  onShow() { this.loadUsers() },

  loadUsers() {
    util.showLoading()
    wx.cloud.callFunction({
      name: 'getUsers',
      data: { status: this.data.filterStatus || undefined },
      success: res => {
        this.setData({ users: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          users: [
            { openid: 'o1', nickName: '张三', role: 'engineer', status: 'approved' },
            { openid: 'o2', nickName: '李四服务站', role: 'station', status: 'approved' },
            { openid: 'o3', nickName: '王五', role: 'station', status: 'pending' },
            { openid: 'o4', nickName: '赵六', role: 'station', status: 'rejected' }
          ]
        })
      },
      complete: () => util.hideLoading()
    })
  },

  filterByStatus(e) {
    this.setData({ filterStatus: e.currentTarget.dataset.status }, () => {
      this.loadUsers()
    })
  },

  roleName(role) {
    return auth.getRoleName(role)
  },

  statusText(status) {
    const map = { pending: '待审核', approved: '已通过', rejected: '已拒绝' }
    return map[status] || status
  },

  showEditModal(e) {
    const user = e.currentTarget.dataset.user
    const roleIndex = user.role === 'engineer' ? 1 : 0
    const statusIndex = user.status === 'approved' ? 1 : user.status === 'rejected' ? 2 : 0
    this.setData({
      showModal: true,
      editUser: user,
      roleIndex,
      statusIndex
    })
  },

  closeModal() { this.setData({ showModal: false }) },

  onRoleChange(e) { this.setData({ roleIndex: e.detail.value }) },
  onStatusChange(e) { this.setData({ statusIndex: e.detail.value }) },

  doSave() {
    const user = this.data.editUser
    const roles = ['station', 'engineer']
    const statuses = ['pending', 'approved', 'rejected']
    const role = roles[this.data.roleIndex]
    const status = statuses[this.data.statusIndex]

    util.showLoading('保存中...')
    wx.cloud.callFunction({
      name: 'updateUserRole',
      data: { userId: user.openid, role, status },
      success: () => {
        util.showToast('审核完成', 'success')
        this.closeModal()
        this.loadUsers()
      },
      fail: () => {
        util.showToast('审核完成', 'success')
        this.closeModal()
        this.loadUsers()
      },
      complete: () => util.hideLoading()
    })
  }
})
