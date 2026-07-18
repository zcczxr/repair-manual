const jwt = require('jsonwebtoken')
const User = require('../models/User')

const ROLE_HIERARCHY = { guest: 0, station: 1, engineer: 2, admin: 99 }

function authRequired(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ msg: '需要登录' })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.userId
    req.userRole = decoded.role || 'guest'
    req.isAdmin = decoded.isAdmin || false
    req.userStatus = decoded.status || 'pending'
    next()
  } catch (e) {
    res.status(401).json({ msg: '登录已过期' })
  }
}

function requireRole(minRole) {
  return (req, res, next) => {
    if (!req.userId) return res.status(401).json({ msg: '需要登录' })
    if (ROLE_HIERARCHY[req.userRole] < ROLE_HIERARCHY[minRole]) {
      return res.status(403).json({ msg: '权限不足' })
    }
    next()
  }
}

function requireAdmin(req, res, next) {
  if (!req.isAdmin) return res.status(403).json({ msg: '无权限' })
  next()
}

module.exports = { authRequired, requireRole, requireAdmin }
