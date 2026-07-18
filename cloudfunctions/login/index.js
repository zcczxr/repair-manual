const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { register, userInfo } = event

  const { data: adminList } = await db.collection('admins').where({ openid: OPENID }).get()
  const isAdmin = adminList.length > 0

  const { data: existing } = await db.collection('users').where({ openid: OPENID }).get()
  const userExists = existing.length > 0

  if (register && userInfo) {
    if (userExists) {
      const u = existing[0]
      return {
        openid: OPENID, isAdmin,
        role: isAdmin ? 'admin' : (u.role || 'station'),
        status: isAdmin ? 'approved' : (u.status || 'pending'),
        userData: u, userInfo: { nickName: u.name },
        duplicate: true
      }
    }
    const newUser = {
      openid: OPENID,
      role: userInfo.role || 'station',
      status: isAdmin ? 'approved' : 'pending',
      name: userInfo.name || '',
      phone: userInfo.phone || '',
      address: userInfo.address || '',
      stationName: userInfo.stationName || '',
      engineerId: userInfo.engineerId || '',
      createTime: db.serverDate()
    }
    await db.collection('users').add({ data: newUser })
    return {
      openid: OPENID, isAdmin,
      role: newUser.role, status: newUser.status,
      userData: newUser, userInfo: { nickName: newUser.name }
    }
  }

  if (userExists) {
    const u = existing[0]
    return {
      openid: OPENID, isAdmin,
      role: isAdmin ? 'admin' : (u.role || 'station'),
      status: isAdmin ? 'approved' : (u.status || 'pending'),
      userData: u, userInfo: { nickName: u.name }
    }
  }

  return {
    openid: OPENID, isAdmin,
    role: 'station', status: 'pending',
    userData: null, userInfo: null
  }
}