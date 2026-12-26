require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const flatRoutes = require("./routes/flatRoutes");
const billRoutes = require("./routes/billRoutes");
const complaintRoutes = require("./routes/complainRoutes");
const noticeRoutes = require("./routes/noticesRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const visitorRoutes = require("./routes/visitorRoutes");

const ALLOWED_ORIGINS = ["http://localhost:5173", "http://localhost:5174"];

const app = express();
app.disable("x-powered-by");

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials: true,
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  socket.on("join", ({ userId, role }) => {
    if (userId) socket.join(`user:${userId}`);
    if (role) socket.join(`role:${role}`);
  });
});

app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "Society Management API running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/flats", flatRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/visitors", visitorRoutes);

app.use((err, req, res, next) => {
  const status = err.name === "CastError" || err.name === "ValidationError" ? 400 : 500;
  res.status(status).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

start();