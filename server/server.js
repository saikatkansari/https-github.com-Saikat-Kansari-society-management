require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const User = require("./models/User");
const { protect, allowRoles } = require("./middleware/auth");

const app = express();

connectDB().catch((err) => {
  console.error("Database connection failed:", err);
  process.exit(1);
});

app.use(cors());
app.use(express.json());

app.get("/api/users", protect, allowRoles("admin"), async (req, res) => {
  try {
    const filter = req.query.role ? { role: req.query.role } : {};
    const users = await User.find(filter).select("-password");
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load users" });
  }
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/flats", require("./routes/flatRoutes"));
app.use("/api/bills", require("./routes/billRoutes"));
app.use("/api/notices", require("./routes/noticesRoutes"));
app.use("/api/complaints", require("./routes/complaintRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/visitors", require("./routes/visitorRoutes"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});