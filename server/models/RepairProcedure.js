const mongoose = require('mongoose')
const stepSchema = new mongoose.Schema({
  stepNo: { type: Number },
  title: { type: String },
  description: { type: String },
  warnings: { type: String, default: '' },
  imageUrls: [{ type: String }]
})
const repairProcedureSchema = new mongoose.Schema({
  projectId: { type: String },
  title: { type: String, required: true },
  summary: { type: String, default: '' },
  difficulty: { type: String, enum: ['初级', '中级', '高级'], default: '中级' },
  estimatedTime: { type: String, default: '约60分钟' },
  category: { type: String, default: '拆装' },
  tools: [{ type: String }],
  precautions: { type: String, default: '' },
  steps: [stepSchema],
  torqueSpecs: { type: String, default: '' },
  createTime: { type: Date, default: Date.now }
})
module.exports = mongoose.model('RepairProcedure', repairProcedureSchema)
