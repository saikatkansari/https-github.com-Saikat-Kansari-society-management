require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");

const run = async () => {
  await connectDB();
  const passwordHash = await bcrypt.hash("Pass@123", 10);

  const accounts = [
    {
      name: "Society Admin",
      email: "admin@society.test",
      passwordHash,
      role: "admin",
      phone: "9999999999",
    },
    {
      name: "Gate Guard",
      email: "guard@society.test",
      passwordHash,
      role: "guard",
      phone: "8888888888",
    },
    {
      name: "Flat Resident",
      email: "resident@society.test",
      passwordHash,
      role: "resident",
      phone: "7777777777",
    },
  ];

  for (const acc of accounts) {
    await User.updateOne({ email: acc.email }, { $setOnInsert: acc }, { upsert: true });
  }

  console.log("Seeded admin, guard, and resident accounts");
  process.exit(0);
};

run();