const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
  {
    flatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Flat",
      required: true,
    },
    month: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["unpaid", "paid"],
      default: "unpaid",
    },
    paidAt: { type: Date, default: null },
    paymentRef: { type: String, default: null },
  },
  { timestamps: true }
);

billSchema.index({ flatId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Bill", billSchema);