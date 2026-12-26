const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

// Single login for admin, security, and resident
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role, flatId: user.flatId || null },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        flatId: user.flatId || null,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin-only account creation for resident and security
router.post("/register", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { name, email, password, role, flatId, phone } = req.body;
    if (!["resident", "security"].includes(role)) {
      return res.status(400).json({ message: "Role must be resident or security" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      flatId: role === "resident" ? flatId : undefined,
      phone,
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      flatId: user.flatId || null,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;