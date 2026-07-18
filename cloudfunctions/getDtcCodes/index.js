const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event) => {
  let query = {}
  if (event.dtcId) { query._id = event.dtcId }
  else if (event.keyword) {
    const regex = db.RegExp({ regexp: event.keyword, options: 'i' })
    query = db.command.or([{ code: regex }, { description: regex }])
  }
  try {
    let q = db.collection('dtc_codes').where(query)
    if (event.limit && !event.keyword) q = q.limit(event.limit)
    const { data } = await q.orderBy('code', 'asc').get()
    return { data }
  } catch(e) { return { data: [] } }
}