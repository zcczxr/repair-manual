const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { data: admin } = await db.collection('admins').where({ openid: OPENID }).get()
  if (admin.length === 0) return { data: [] }

  let query = {}
  if (event.status) query.status = event.status
  if (event.role) query.role = event.role

  try {
    const { data } = await db.collection('users').where(query).orderBy('createTime', 'desc').get()
    return { data }
  } catch(e) { return { data: [] } }
}