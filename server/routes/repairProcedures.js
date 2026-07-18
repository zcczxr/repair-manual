const express = require('express')
const RepairProcedure = require('../models/RepairProcedure')
const { authRequired, requireAdmin } = require('../middleware/auth')
const router = express.Router()

router.get('/', authRequired, async (req, res) => {
  try {
    let query = {}
    if (req.query.projectId) query.projectId = req.query.projectId
    if (req.query.category) query.category = req.query.category
    if (req.query.procedureId) query._id = req.query.procedureId
    let q = RepairProcedure.find(query).sort({ createTime: -1 })
    if (req.query.limit) q = q.limit(parseInt(req.query.limit))
    const data = await q
    res.json({ data })
  } catch (e) { res.json({ data: [] }) }
})

router.post('/', authRequired, requireAdmin, async (req, res) => {
  try {
    await RepairProcedure.create({ ...req.body, createTime: new Date() })
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.put('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await RepairProcedure.findByIdAndUpdate(req.params.id, { ...req.body, updateTime: new Date() })
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.delete('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await RepairProcedure.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

module.exports = router
