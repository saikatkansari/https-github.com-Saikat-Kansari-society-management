const express = require("express");
const Flat = require("../models/Flat");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, allowRoles("admin"), async (req, res) => {
  res.json(await Flat.find());
});

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    res.status(201).json(await Flat.create(req.body));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;