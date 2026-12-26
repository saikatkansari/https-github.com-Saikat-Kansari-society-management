const express = require("express");
const Flat = require("../models/Flat");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

// Admin adds a flat
router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const flat = await Flat.create(req.body);
    res.status(201).json(flat);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Admin and Security can view all flats
router.get("/", protect, allowRoles("admin", "security"), async (req, res) => {
  try {
    const flats = await Flat.find();
    res.json(flats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;