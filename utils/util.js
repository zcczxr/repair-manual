const app = getApp()

function checkAdmin(callback) {
  wx.cloud.callFunction({
    name: 'checkAdmin',
    success: res => {
      const isAdmin = res.result && res.result.isAdmin
      app.globalData.isAdmin = isAdmin
      if (callback) callback(isAdmin)
    },
    fail: () => {
      app.globalData.isAdmin = false
      if (callback) callback(false)
    }
  })
}

function showToast(title, icon = 'none') {
  wx.showToast({ title, icon, duration: 2000 })
}

function showLoading(title = '加载中...') {
  wx.showLoading({ title, mask: true })
}

function hideLoading() {
  wx.hideLoading()
}

function formatTime(date) {
  const d = new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

module.exports = {
  checkAdmin,
  showToast,
  showLoading,
  hideLoading,
  formatTime
}
