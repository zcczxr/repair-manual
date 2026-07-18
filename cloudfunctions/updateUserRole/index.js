const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { data: admin } = await db.collection('admins').where({ openid: OPENID }).get()
  if (admin.length === 0) return { success: false, msg: '无权限' }

  const { userId, role, status } = event
  if (!userId) return { success: false, msg: '参数不完整' }

  try {
    const updateData = {}
    if (role) updateData.role = role
    if (status) updateData.status = status
    await db.collection('users').doc(userId).update({ data: updateData })
    return { success: true }
  } catch(e) { return { success: false, msg: e.message } }
}