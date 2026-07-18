const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { action, itemId, type, title, favId } = event
  try {
    if (action === 'add') {
      const { data } = await db.collection('favorites').where({ openid: OPENID, itemId, type }).get()
      if (data.length === 0) await db.collection('favorites').add({ data: { openid: OPENID, itemId, type, title, createdAt: db.serverDate() } })
    } else if (action === 'remove') {
      if (favId) await db.collection('favorites').doc(favId).remove()
      else { const { data } = await db.collection('favorites').where({ openid: OPENID, itemId, type }).get(); if (data.length > 0) await db.collection('favorites').doc(data[0]._id).remove() }
    }
    return { success: true }
  } catch(e) { return { success: false, msg: e.message } }
}