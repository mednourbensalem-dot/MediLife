require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const { validateEnv } = require("./config/env");
const { connectDB, getClient, getDB } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const medicalRecordRoutes = require("./routes/medicalRecordRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const medicationReminderRoutes = require("./routes/medicationReminderRoutes");

const { createUserIndexes, ensurePrimaryAdmin } = require("./models/User");
const { createDoctorIndexes } = require("./models/Doctor");
const { createAppointmentIndexes } = require("./models/Appointment");
const { createNotificationIndexes } = require("./models/Notification");
const { createMedicalRecordIndexes } = require("./models/MedicalRecord");
const { createMedicationIndexes } = require("./models/Medication");
const {
  createMedicationReminderIndexes
} = require("./models/MedicationReminder");
const {
  startMedicationReminderScheduler,
  stopMedicationReminderScheduler
} = require("./services/medicationReminderService");

const app = express();
let httpServer = null;

function allowedOrigins() {
  const configured = String(
    process.env.CORS_ORIGINS || process.env.FRONTEND_URL || ""
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const local =
    process.env.NODE_ENV === "production"
      ? []
      : [
          "http://localhost:3000",
          "http://127.0.0.1:3000",
          "http://localhost:5500",
          "http://127.0.0.1:5500"
        ];

  return new Set([...configured, ...local]);
}

const origins = allowedOrigins();

app.set("trust proxy", Number(process.env.TRUST_PROXY || 1));
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header: curl, health checks and server-to-server calls.
      if (!origin || origins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS origin not allowed"));
    }
  })
);

app.use(express.json({ limit: "100kb" }));

// Health checks do not count against the API rate limit.
app.get("/api/health", async (req, res) => {
  try {
    await getDB().command({ ping: 1 });
    return res.json({
      status: "OK",
      message: "MediLife API is healthy"
    });
  } catch (error) {
    return res.status(503).json({
      status: "UNAVAILABLE",
      message: "Database is not reachable"
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to MediLife API",
    status: "running"
  });
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Try again later."
  }
});

app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/medication-reminders", medicationReminderRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use((error, req, res, next) => {
  if (error.message === "CORS origin not allowed") {
    return res.status(403).json({
      message: "This origin is not allowed"
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large"
    });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      message: "Invalid JSON body"
    });
  }

  console.error("Unhandled request error:", error.message);

  return res.status(500).json({
    message: "Internal server error"
  });
});

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  validateEnv();

  await connectDB();

  await createUserIndexes();
  await createDoctorIndexes();
  await createAppointmentIndexes();
  await createNotificationIndexes();
  await createMedicalRecordIndexes();
  await createMedicationIndexes();
  await createMedicationReminderIndexes();

  await ensurePrimaryAdmin();
  startMedicationReminderScheduler();

  httpServer = app.listen(PORT, "0.0.0.0", () => {
    console.log(`MediLife API running on port ${PORT}`);
  });

  return httpServer;
}

function shutdown(signal) {
  console.log(`${signal} received, shutting down`);

  stopMedicationReminderScheduler();

  const closeServer = () => {
    const client = (() => {
      try {
        return getClient();
      } catch (error) {
        return null;
      }
    })();

    if (client) {
      client.close().finally(() => process.exit(0));
    } else {
      process.exit(0);
    }
  };

  if (httpServer) {
    httpServer.close(closeServer);
  } else {
    closeServer();
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = { app, startServer };
