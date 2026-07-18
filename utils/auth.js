const app = getApp()

const ROLES = {
  GUEST: 'guest',
  STATION: 'station',
  ENGINEER: 'engineer',
  ADMIN: 'admin'
}

const ROLE_NAMES = {
  guest: '游客',
  station: '服务站',
  engineer: '服务工程师',
  admin: '管理员'
}

const ROLE_HIERARCHY = {
  guest: 0,
  station: 1,
  engineer: 2,
  admin: 99
}

function hasPermission(minRole) {
  const userRole = getUserRole()
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole]
}

function getUserRole() {
  const role = app.globalData.userRole || 'guest'
  return role
}

function getRoleName(role) {
  return ROLE_NAMES[role] || '未知'
}

function requireAuth(minRole, callback) {
  const app2 = getApp()
  if (!app2.globalData.openid) {
    wx.showModal({
      title: '需要登录',
      content: '请先登录后再浏览内容',
      success: () => {
        wx.switchTab({ url: '/pages/profile/profile' })
      }
    })
    return false
  }
  if (app2.globalData.userStatus !== 'approved') {
    wx.showModal({
      title: '账号未审核',
      content: '你的账号正在审核中，请等待管理员审核通过',
      showCancel: false
    })
    return false
  }
  const userRole = getUserRole()
  if (ROLE_HIERARCHY[userRole] < ROLE_HIERARCHY[minRole]) {
    wx.showModal({
      title: '权限不足',
      content: '你的账号权限不足以查看此内容',
      showCancel: false
    })
    return false
  }
  return true
}

module.exports = {
  ROLES, ROLE_NAMES, ROLE_HIERARCHY,
  hasPermission, getUserRole, getRoleName, requireAuth
}