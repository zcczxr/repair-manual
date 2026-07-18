const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event) => {
  let query = {}
  if (event.projectId) query.projectId = event.projectId
  if (event.category) query.category = event.category
  if (event.procedureId) query._id = event.procedureId
  try {
    let q = db.collection('repair_procedures').where(query)
    if (event.limit) q = q.limit(event.limit)
    const { data } = await q.orderBy('createTime', 'desc').get()
    return { data }
  } catch(e) { return { data: [] } }
}