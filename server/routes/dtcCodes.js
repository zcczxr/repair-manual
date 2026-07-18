const express = require('express')
const DtcCode = require('../models/DtcCode')
const { authRequired, requireAdmin } = require('../middleware/auth')
const router = express.Router()

router.get('/', authRequired, async (req, res) => {
  try {
    let query = {}
    if (req.query.dtcId) { query._id = req.query.dtcId }
    else if (req.query.keyword) {
      const kw = req.query.keyword
      query.$or = [
        { code: { $regex: kw, $options: 'i' } },
        { description: { $regex: kw, $options: 'i' } }
      ]
    }
    let q = DtcCode.find(query).sort({ code: 1 })
    if (req.query.limit && !req.query.keyword) q = q.limit(parseInt(req.query.limit))
    const data = await q
    res.json({ data })
  } catch (e) { res.json({ data: [] }) }
})

router.post('/', authRequired, requireAdmin, async (req, res) => {
  try {
    await DtcCode.create({ ...req.body, createTime: new Date() })
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.put('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await DtcCode.findByIdAndUpdate(req.params.id, { ...req.body, updateTime: new Date() })
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.delete('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await DtcCode.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

module.exports = router
