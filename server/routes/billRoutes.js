const express = require("express");
const Bill = require("../models/Bill");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    res.status(201).json(await Bill.create(req.body));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.patch("/:id/pay", protect, allowRoles("admin", "resident"), async (req, res) => {
  const query =
    req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, user: req.user.id };

  const bill = await Bill.findOneAndUpdate(
    query,
    { status: "paid", paidAt: new Date() },
    { new: true }
  );
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  res.json(bill);
});

router.get("/my", protect, async (req, res) => {
  res.json(await Bill.find({ user: req.user.id }));
});

module.exports = router;