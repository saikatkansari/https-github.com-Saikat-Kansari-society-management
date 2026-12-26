const express = require("express");
const Bill = require("../Bill");
const router = express.Router();

// List bills (filter by flatId or status if passed)
router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.flatId) filter.flatId = req.query.flatId;
  if (req.query.status) filter.status = req.query.status;
  const bills = await Bill.find(filter).populate("flatId").sort({ createdAt: -1 });
  res.json(bills);
});

// Admin: generate a bill for a flat and month
router.post("/", async (req, res) => {
  try {
    const bill = await Bill.create({
      flatId: req.body.flatId,
      month: req.body.month,
      amount: req.body.amount,
    });
    res.status(201).json(bill);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Bill already exists for this flat and month" });
    }
    res.status(400).json({ message: err.message });
  }
});

// Mark a bill as paid
router.patch("/:id/pay", async (req, res) => {
  const bill = await Bill.findByIdAndUpdate(
    req.params.id,
    {
      status: "paid",
      paidAt: new Date(),
      paymentRef: req.body.paymentRef || `MANUAL-${Date.now()}`,
    },
    { new: true }
  );
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  res.json(bill);
});

module.exports = router;