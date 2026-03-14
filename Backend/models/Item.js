const mongoose = require('mongoose');

// One flexible model handles all 9 stores
// 'storeType' tells which store this item belongs to
// 'data' holds any dynamic fields (bakery fields, cloth fields, etc.)

const itemSchema = new mongoose.Schema({
  itemId: {
    type: String,
    required: true,
    trim: true
  },
  storeType: {
    type: String,
    required: true,
    enum: ['bakery', 'biryani', 'cloth', 'cosmetics', 'grocery', 'medical', 'shoe', 'stationery', 'sweet']
  },
  // Dynamic fields stored as flexible key-value pairs
  name:         { type: String },
  type:         { type: String },
  flavour:      { type: String },
  brand:        { type: String },
  colour:       { type: String },
  manufacturer: { type: String },
  description:  { type: String },
  cutlery:      { type: String },
  size:         { type: Number },
  price:        { type: Number },
  quantity:     { type: Number },
  mfgDate:      { type: String },
  expiry:       { type: String },
  purchaseDate: { type: String }
}, { timestamps: true });

// Compound unique index: same itemId cannot repeat in the same store
itemSchema.index({ itemId: 1, storeType: 1 }, { unique: true });

module.exports = mongoose.model('Item', itemSchema);