
const {
  createMedicationReminder,
  findMedicationReminderById,
  getPatientMedicationReminders,
  updateMedicationReminderStatus
} = require("../models/MedicationReminder");

const { findMedicationById } = require("../models/Medication");

// Create reminder (patient only, for their own medication)
async function createReminder(req, res) {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({
        message: "Only patients can create their medication reminders"
      });
    }

    const { medicationId, scheduledAt } = req.body;

    const medication = await findMedicationById(medicationId);

    if (
      !medication ||
      medication.patientId.toString() !== req.user.id
    ) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    const reminder = await createMedicationReminder({
      patientId: req.user.id,
      medicationId,
      scheduledAt
    });

    return res.status(201).json({
      message: "Medication reminder created successfully",
      reminder
    });
  } catch (error) {
    if (
      error.message &&
      (
        error.message.toLowerCase().includes("invalid") ||
        error.message.includes("required") ||
        error.message.includes("future")
      )
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Create reminder error:", error);

    return res.status(500).json({
      message: "Failed to create medication reminder"
    });
  }
}

// Get current patient's reminders
async function getMyReminders(req, res) {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({
        message: "Only patients can view their medication reminders"
      });
    }

    const reminders = await getPatientMedicationReminders(
      req.user.id
    );

    return res.status(200).json({
      count: reminders.length,
      reminders
    });
  } catch (error) {
    console.error("Get reminders error:", error);

    return res.status(500).json({
      message: "Failed to retrieve medication reminders"
    });
  }
}

// Update reminder status (patient owner only)
async function updateReminderStatus(req, res) {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({
        message: "Only patients can update their medication reminders"
      });
    }

    const reminder = await findMedicationReminderById(
      req.params.id
    );

    if (!reminder) {
      return res.status(404).json({
        message: "Reminder not found"
      });
    }

    if (reminder.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You don't have permission to update this reminder"
      });
    }

    const updatedReminder = await updateMedicationReminderStatus(
      req.params.id,
      req.body.status
    );

    return res.status(200).json({
      message: "Reminder status updated successfully",
      reminder: updatedReminder
    });
  } catch (error) {
    if (error.message === "Reminder not found") {
      return res.status(404).json({
        message: error.message
      });
    }

    if (
      error.message &&
      (
        error.message.toLowerCase().includes("invalid") ||
        error.message.includes("status")
      )
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Update reminder error:", error);

    return res.status(500).json({
      message: "Failed to update reminder"
    });
  }
}

module.exports = {
  createReminder,
  getMyReminders,
  updateReminderStatus
};
