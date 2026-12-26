const express = require("express");
const Complaint = require("../models/Complaint");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const complaint = await Complaint.create({
      ...req.body,
      user: req.user.id,
    });
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/my", protect, async (req, res) => {
  res.json(await Complaint.find({ user: req.user.id }));
});

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  res.json(await Complaint.find());
});

router.patch("/:id", protect, allowRoles("admin"), async (req, res) => {
  const complaint = await Complaint.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  if (!complaint) return res.status(404).json({ message: "Complaint not found" });
  res.json(complaint);
});

module.exports = router;