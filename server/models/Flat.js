const mongoose = require("mongoose");

const flatSchema = new mongoose.Schema(
  {
    wing: { type: String, required: true, trim: true },
    number: { type: String, required: true, unique: true, trim: true },
    floor: { type: Number, required: true },
    monthlyMaintenance: { type: Number, required: true, min: 0 },
    residentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Flat", flatSchema);