const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  itemId:    { type: String, required: true },
  name:      { type: String },
  type:      { type: String },
  price:     { type: Number, required: true },
  billQty:   { type: Number, required: true },
  subtotal:  { type: Number, required: true }
});

const billSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  storeType: {
    type: String,
    required: true,
    enum: ['bakery', 'biryani', 'cloth', 'cosmetics', 'grocery', 'medical', 'shoe', 'stationery', 'sweet']
  },
  items:    [billItemSchema],
  total:    { type: Number, required: true },
  billDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Bill', billSchema);