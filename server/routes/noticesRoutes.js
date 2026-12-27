const express = require("express");
const router = express.Router();
const { protect, allowRoles } = require("../middleware/auth");
const Bill = require("../models/Bill");

// Resident: get only logged-in resident's bills (kept above /:id)
router.get("/my", protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const bills = await Bill.find({ resident: userId }).sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Failed to load bills" });
  }
});

// Admin: get all bills
router.get("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate("resident", "name email flatNumber")
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Failed to load bills" });
  }
});

// Admin: generate a new bill
router.post("/", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { resident, flatNumber, amount, month } = req.body;
    const bill = await Bill.create({
      resident,
      flatNumber,
      amount: Number(amount),
      month,
    });
    const populated = await bill.populate("resident", "name email flatNumber");
    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Bill already exists for this resident and month" });
    }
    res.status(400).json({ message: err.message || "Failed to create bill" });
  }
});

// Admin: mark a bill as paid
router.patch("/:id/pay", protect, allowRoles("admin"), async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { status: "Paid", paidAt: new Date() },
      { new: true }
    ).populate("resident", "name email flatNumber");

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }
    res.json(bill);
  } catch (err) {
    res.status(400).json({ message: "Failed to update bill" });
  }
});

module.exports = router;