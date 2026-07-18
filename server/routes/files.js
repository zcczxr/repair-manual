const express = require('express')
const multer = require('multer')
const path = require('path')
const File = require('../models/File')
const { authRequired, requireAdmin } = require('../middleware/auth')
const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
})
const upload = multer({ storage })

router.get('/', authRequired, async (req, res) => {
  try {
    let query = {}
    if (req.query.category) query.category = req.query.category
    if (req.query.keyword) query.name = { $regex: req.query.keyword, $options: 'i' }
    const data = await File.find(query).sort({ createTime: -1 })
    res.json({ data })
  } catch (e) { res.json({ data: [] }) }
})

router.post('/', authRequired, requireAdmin, upload.single('file'), async (req, res) => {
  try {
    const fileData = {
      name: req.body.name || req.file?.originalname || '',
      url: req.file ? `/uploads/${req.file.filename}` : '',
      category: req.body.category || '其他',
      projectId: req.body.projectId || '',
      fileType: req.file?.mimetype || '',
      fileSize: req.file?.size || 0,
      userId: req.userId,
      createTime: new Date()
    }
    await File.create(fileData)
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

router.delete('/:id', authRequired, requireAdmin, async (req, res) => {
  try {
    await File.findByIdAndDelete(req.params.id)
    res.json({ success: true })
  } catch (e) { res.json({ success: false, msg: e.message }) }
})

module.exports = router
