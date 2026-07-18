const mongoose = require('mongoose')
const dtcCodeSchema = new mongoose.Schema({
  code: { type: String, required: true },
  description: { type: String, default: '' },
  severity: { type: String, default: '中' },
  dtcType: { type: String, default: '' },
  projectId: { type: String, default: '' },
  possibleCauses: [{ type: String }],
  diagnosisSteps: [{ type: String }],
  solution: { type: String, default: '' },
  relatedProcedures: [{ _id: String, title: String }],
  createTime: { type: Date, default: Date.now }
})
dtcCodeSchema.index({ code: 1 })
dtcCodeSchema.index({ description: 'text', code: 'text' })
module.exports = mongoose.model('DtcCode', dtcCodeSchema)
