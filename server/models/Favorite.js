const mongoose = require('mongoose')
const favoriteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  itemId: { type: String, required: true },
  type: { type: String, enum: ['procedure', 'dtc'], required: true },
  title: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
})
favoriteSchema.index({ userId: 1, itemId: 1, type: 1 }, { unique: true })
module.exports = mongoose.model('Favorite', favoriteSchema)
