const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    facility: {
      type: String,
      enum: ["clubhouse", "gym"],
      required: true,
    },
    flatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Flat",
      required: true,
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: { type: String, required: true, trim: true },
    slot: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  { timestamps: true }
);

bookingSchema.index({ facility: 1, date: 1, slot: 1 }, { unique: true });

module.exports = mongoose.model("Booking", bookingSchema);