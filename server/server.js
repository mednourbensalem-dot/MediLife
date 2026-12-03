
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const { connectDB } = require("./config/db");
const { createUserIndexes } = require("./models/User");

const app = express();
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const { createDoctorIndexes } = require("./models/Doctor");

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
  })
);

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to MediLife API",
    status: "running"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "MediLife API is healthy"
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    await createUserIndexes();
    await createDoctorIndexes();

    app.listen(PORT, () => {
      console.log(`MediLife API running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
