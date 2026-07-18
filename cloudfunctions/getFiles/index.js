const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event) => {
  let query = {}
  if (event.category) query.category = event.category
  if (event.keyword) query.name = db.RegExp({ regexp: event.keyword, options: 'i' })
  try {
    const { data } = await db.collection('files').where(query).orderBy('createTime', 'desc').get()
    return { data }
  } catch(e) { return { data: [] } }
}