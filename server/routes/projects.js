const express = require('express')
const Project = require('../models/Project')
const { authRequired, requireAdmin } = require('../middleware/auth')
const router = express.Router()

router.get('/', authRequired, async (req, res) => {
  try {
    let query = {}
    if (req.query.type) query.type = req.query.type
    if (req.query.projectId) query.projectId = req.query.projectId
    const data = await Project.find(query).sort({ projectId: 1 })
    res.json({ data })
  } catch (e) { res.json({ data: [] }) }
})

router.post('/', authRequired, requireAdmin, async (req, res) => {
  try {
    await Project.create({ ...req.body, createTime: new Date() })
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.put('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await Project.findByIdAndUpdate(req.params.id, { ...req.body, updateTime: new Date() })
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.delete('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

module.exports = router
