const express = require("express");
const Booking = require("../models/Booking");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();
const ALLOWED_FACILITIES = new Set(["clubhouse", "gym"]);

router.post("/", protect, async (req, res) => {
  try {
    const { facility, date, slot } = req.body;
    if (!ALLOWED_FACILITIES.has(facility)) {
      return res.status(400).json({ message: "Facility must be clubhouse or gym" });
    }

    const conflict = await Booking.findOne({
      facility,
      date,
      slot,
      status: { $ne: "rejected" },
    });
    if (conflict) {
      return res.status(409).json({ message: "Slot already booked" });
    }

    const booking = await Booking.create({ ...req.body, user: req.user.id });
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  res.json(await Booking.find().sort({ createdAt: -1 }));
});

router.get("/my", protect, async (req, res) => {
  res.json(await Booking.find({ user: req.user.id }));
});

router.patch("/:id", protect, allowRoles("admin"), async (req, res) => {
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  res.json(booking);
});

module.exports = router;