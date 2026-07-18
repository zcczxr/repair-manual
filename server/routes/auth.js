const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { authRequired } = require('../middleware/auth')
const router = express.Router()

router.post('/login', async (req, res) => {
  try {
    const { phone, password, register, userInfo } = req.body
    let user = await User.findOne({ phone })
    if (register && userInfo) {
      if (user) {
        const token = jwt.sign(
          { userId: user._id, role: user.role, isAdmin: user.isAdmin, status: user.status },
          process.env.JWT_SECRET, { expiresIn: '30d' }
        )
        return res.json({ token, user, duplicate: true })
      }
      const hashed = await bcrypt.hash(password || '123456', 10)
      user = await User.create({
        phone, password: hashed,
        name: userInfo.name || '', address: userInfo.address || '',
        role: userInfo.role || 'station',
        stationName: userInfo.stationName || '',
        engineerId: userInfo.engineerId || '',
        status: userInfo.isAdmin ? 'approved' : 'pending'
      })
      const token = jwt.sign(
        { userId: user._id, role: user.role, isAdmin: user.isAdmin, status: user.status },
        process.env.JWT_SECRET, { expiresIn: '30d' }
      )
      return res.json({ token, user })
    }
    if (!user) return res.status(400).json({ msg: '用户不存在' })
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(400).json({ msg: '密码错误' })
    const token = jwt.sign(
      { userId: user._id, role: user.role, isAdmin: user.isAdmin, status: user.status },
      process.env.JWT_SECRET, { expiresIn: '30d' }
    )
    res.json({ token, user })
  } catch (e) { res.status(500).json({ msg: e.message }) }
})

router.get('/me', authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) return res.status(404).json({ msg: '用户不存在' })
    res.json({ user })
  } catch (e) { res.status(500).json({ msg: e.message }) }
})

router.put('/me', authRequired, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.userId, req.body, { new: true })
    res.json({ user })
  } catch (e) { res.status(500).json({ msg: e.message }) }
})

module.exports = router
