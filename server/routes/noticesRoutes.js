const express = require("express");
const Notice = require("../models/Notice");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  res.json(await Notice.find().sort({ createdAt: -1 }));
});

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    res.status(201).json(await Notice.create({ ...req.body, createdBy: req.user.id }));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", protect, allowRoles("admin"), async (req, res) => {
  const deleted = await Notice.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Notice not found" });
  res.json({ message: "Notice deleted" });
});

module.exports = router;