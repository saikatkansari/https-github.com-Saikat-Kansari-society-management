const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    flatNumber: { type: String, required: true, trim: true },
    purpose: { type: String, default: "Guest", trim: true },
    status: { type: String, enum: ["Inside", "Exited"], default: "Inside" },
    exitTime: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Visitor", visitorSchema);