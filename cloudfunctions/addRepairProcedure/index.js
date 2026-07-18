const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { data: admin } = await db.collection('admins').where({ openid: OPENID }).get()
  if (admin.length === 0) return { success: false, msg: '无权限' }
  try {
    await db.collection('repair_procedures').add({ data: { ...event.data, createTime: db.serverDate() } }); return { success: true }
  } catch(e) { return { success: false, msg: e.message } }
}