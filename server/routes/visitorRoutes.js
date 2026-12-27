const express = require("express");
const router = express.Router();
const Visitor = require("../models/Visitor");
const { protect, allowRoles } = require("../middleware/auth");

// GET /api/visitors - list newest first (optional ?status=Inside or ?flatNumber=A-101)
router.get("/", protect, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.flatNumber) filter.flatNumber = req.query.flatNumber.trim();

    const visitors = await Visitor.find(filter).sort({ createdAt: -1 });
    res.json(visitors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch visitors" });
  }
});

// POST /api/visitors - log a new visitor entry (admin & security only)
router.post("/", protect, allowRoles("admin", "security"), async (req, res) => {
  try {
    const { name, phone, flatNumber, purpose } = req.body;
    const visitor = await Visitor.create({
      name,
      phone,
      flatNumber,
      purpose,
    });
    if (req.io) req.io.emit("visitor:created", visitor);
    res.status(201).json(visitor);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/visitors/:id/exit - mark visitor as exited (admin & security only)
router.patch(
  "/:id/exit",
  protect,
  allowRoles("admin", "security"),
  async (req, res) => {
    try {
      const visitor = await Visitor.findByIdAndUpdate(
        req.params.id,
        { status: "Exited", exitTime: new Date() },
        { new: true, runValidators: true }
      );
      if (!visitor) {
        return res.status(404).json({ message: "Visitor not found" });
      }
      if (req.io) {
        req.io.emit("visitor:updated", visitor);
        req.io.emit("visitor:decision", visitor);
      }
      res.json(visitor);
    } catch (err) {
      console.error(err);
      res.status(400).json({ message: err.message });
    }
  }
);

module.exports = router;