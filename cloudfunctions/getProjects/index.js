const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event) => {
  let query = {}
  if (event.type) query.type = event.type
  if (event.projectId) query.projectId = event.projectId
  try {
    const { data } = await db.collection('projects').where(query).orderBy('projectId', 'asc').get()
    return { data }
  } catch(e) { return { data: [] } }
}