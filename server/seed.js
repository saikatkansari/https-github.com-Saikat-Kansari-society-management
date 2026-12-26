require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const seedAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = "admin@society.com";
  const existing = await User.findOne({ email });

  if (!existing) {
    const passwordHash = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Society Admin",
      email,
      passwordHash,
      role: "admin",
      phone: "9999999999",
    });
    console.log("Admin created: admin@society.com / Admin@123");
  } else {
    console.log("Admin already exists");
  }

  await mongoose.disconnect();
};

seedAdmin();