const mongoose = require('mongoose')
const projectSchema = new mongoose.Schema({
  projectId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  code: { type: String, default: '' },
  type: { type: String, default: '' },
  description: { type: String, default: '' },
  createTime: { type: Date, default: Date.now }
})
module.exports = mongoose.model('Project', projectSchema)
