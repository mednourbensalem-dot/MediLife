
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const notificationRoutes = require("./routes/notificationRoutes");
const medicalRecordRoutes = require("./routes/medicalRecordRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const medicationReminderRoutes = require("./routes/medicationReminderRoutes");

const { connectDB } = require("./config/db");

const app = express();
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const { createDoctorIndexes } = require("./models/Doctor");
const { createUserIndexes } = require("./models/User");
const { createAppointmentIndexes } = require("./models/Appointment");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const { createNotificationIndexes } = require("./models/Notification");
const {
  createMedicalRecordIndexes
} = require("./models/MedicalRecord");
const {
  createMedicationIndexes
} = require("./models/Medication");
const {
  createMedicationReminderIndexes
} = require("./models/MedicationReminder");
const {
  startMedicationReminderScheduler,
  stopMedicationReminderScheduler
} = require("./services/medicationReminderService");

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/medications", medicationRoutes);
app.use("/api/medication-reminders", medicationReminderRoutes);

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
    await createAppointmentIndexes();
    await createNotificationIndexes();
    await createMedicalRecordIndexes();
    await createMedicationIndexes();
    await createMedicationReminderIndexes();
    startMedicationReminderScheduler();
    app.listen(PORT, () => {
      console.log(`MediLife API running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
process.on("SIGINT", () => {
  stopMedicationReminderScheduler();
  process.exit(0);
});

process.on("SIGTERM", () => {
  stopMedicationReminderScheduler();
  process.exit(0);
});
