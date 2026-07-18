const mongoose = require('mongoose')
const fileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, default: '' },
  category: { type: String, default: '其他' },
  projectId: { type: String, default: '' },
  fileType: { type: String, default: '' },
  fileSize: { type: Number, default: 0 },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createTime: { type: Date, default: Date.now }
})
module.exports = mongoose.model('File', fileSchema)
