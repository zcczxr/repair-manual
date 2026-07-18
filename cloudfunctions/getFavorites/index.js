const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  let query = { openid: OPENID }
  if (event.type) query.type = event.type
  try {
    const { data } = await db.collection('favorites').where(query).orderBy('createdAt', 'desc').get()
    return { data }
  } catch(e) { return { data: [] } }
}