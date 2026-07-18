const express = require('express')
const Favorite = require('../models/Favorite')
const { authRequired } = require('../middleware/auth')
const router = express.Router()

router.get('/', authRequired, async (req, res) => {
  try {
    let query = { userId: req.userId }
    if (req.query.type) query.type = req.query.type
    const data = await Favorite.find(query).sort({ createdAt: -1 })
    res.json({ data })
  } catch (e) { res.json({ data: [] }) }
})

router.post('/', authRequired, async (req, res) => {
  try {
    const { action, itemId, type, title, favId } = req.body
    if (action === 'add') {
      const existing = await Favorite.findOne({ userId: req.userId, itemId, type })
      if (!existing) await Favorite.create({ userId: req.userId, itemId, type, title })
    } else if (action === 'remove') {
      if (favId) await Favorite.findByIdAndDelete(favId)
      else await Favorite.findOneAndDelete({ userId: req.userId, itemId, type })
    }
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

module.exports = router
