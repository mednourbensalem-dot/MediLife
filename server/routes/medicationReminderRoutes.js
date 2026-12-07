
const express = require("express");
const router = express.Router();

const {
  authenticateToken
} = require("../middleware/authMiddleware");

const {
  createReminder,
  getMyReminders,
  updateReminderStatus
} = require("../controllers/medicationReminderController");

// Create a medication reminder
router.post(
  "/",
  authenticateToken,
  createReminder
);

// Get all reminders for the logged-in patient
router.get(
  "/my",
  authenticateToken,
  getMyReminders
);

// Update reminder status
router.patch(
  "/:id/status",
  authenticateToken,
  updateReminderStatus
);

module.exports = router;
