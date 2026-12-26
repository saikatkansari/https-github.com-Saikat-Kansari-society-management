const express = require("express");
const Visitor = require("../models/Visitor");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, allowRoles("admin", "guard"), async (req, res) => {
  try {
    res.status(201).json(await Visitor.create(req.body));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.patch("/:id/exit", protect, allowRoles("admin", "guard"), async (req, res) => {
  const visitor = await Visitor.findByIdAndUpdate(
    req.params.id,
    { exitTime: new Date() },
    { new: true }
  );
  if (!visitor) return res.status(404).json({ message: "Visitor not found" });
  res.json(visitor);
});

router.get("/my", protect, async (req, res) => {
  res.json(await Visitor.find({ host: req.user.id }));
});

module.exports = router;