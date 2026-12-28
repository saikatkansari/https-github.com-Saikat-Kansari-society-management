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

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());