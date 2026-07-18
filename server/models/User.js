const mongoose = require('mongoose')
const userSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['guest', 'station', 'engineer', 'admin'], default: 'station' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  name: { type: String, default: '' },
  address: { type: String, default: '' },
  stationName: { type: String, default: '' },
  engineerId: { type: String, default: '' },
  isAdmin: { type: Boolean, default: false },
  createTime: { type: Date, default: Date.now }
})
module.exports = mongoose.model('User', userSchema)
