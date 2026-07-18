const express = require('express')
const User = require('../models/User')
const { authRequired, requireAdmin } = require('../middleware/auth')
const router = express.Router()

router.get('/', authRequired, requireAdmin, async (req, res) => {
  try {
    let query = {}
    if (req.query.status) query.status = req.query.status
    if (req.query.role) query.role = req.query.role
    const data = await User.find(query).sort({ createTime: -1 })
    res.json({ data })
  } catch (e) { res.json({ data: [] }) }
})

router.put('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    const { role, status } = req.body
    const updateData = {}
    if (role) updateData.role = role
    if (status) updateData.status = status
    if (role === 'admin' || status === 'approved') updateData.isAdmin = true
    await User.findByIdAndUpdate(req.params.id, updateData)
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

module.exports = router
