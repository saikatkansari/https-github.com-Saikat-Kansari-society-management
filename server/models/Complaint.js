const express = require("express");
const Complaint = require("../models/Complaint");
const router = express.Router();

// List complaints (optionally filter by flatId or status)
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.flatId) filter.flatId = req.query.flatId;
    if (req.query.status) filter.status = req.query.status;
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Raise a new complaint
router.post("/", async (req, res) => {
  try {
    const complaint = await Complaint.create(req.body);
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update complaint status (e.g., open -> in-progress -> resolved)
router.patch("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    res.json(complaint);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;