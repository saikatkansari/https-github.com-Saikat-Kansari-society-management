// server/models/Bill.js
const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    flatNumber: { type: String, trim: true },
    amount: { type: Number, required: true, min: 1 },
    month: { type: String, required: true, trim: true }, // e.g. "Dec 2026"
    status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

billSchema.index({ resident: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Bill', billSchema);