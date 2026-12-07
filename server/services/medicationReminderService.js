
const {
  getDueMedicationReminders,
  markReminderNotificationSent,
  getMissedMedicationReminders,
  markMedicationReminderAsMissed
} = require("../models/MedicationReminder");

const { findMedicationById } = require("../models/Medication");

const { createNotification } = require("../models/Notification");

let isProcessing = false;
let schedulerInterval = null;

// Process reminders whose scheduled time has arrived
async function processDueMedicationReminders() {
  if (isProcessing) {
    return;
  }

  isProcessing = true;

  try {
  // First, mark reminders older than 60 minutes as missed
  const missedReminders = await getMissedMedicationReminders();

  for (const reminder of missedReminders) {
    const marked = await markMedicationReminderAsMissed(
      reminder._id.toString()
    );

    if (marked) {
      console.log(
        `Medication reminder marked as missed: ${reminder._id}`
      );
    }
  }

  // Then process reminders that are due
  const reminders = await getDueMedicationReminders();
    for (const reminder of reminders) {
      try {
        const medication = await findMedicationById(
          reminder.medicationId.toString()
        );

        if (!medication || medication.status !== "active") {
          continue;
        }

        await createNotification({
  recipientId: reminder.patientId.toString(),
  type: "medication_reminder",
  title: "Medication reminder",
  message: `It is time to take ${medication.name} (${medication.dosage}).`,
  relatedMedicationReminderId: reminder._id.toString()
});

        const marked = await markReminderNotificationSent(
          reminder._id.toString()
        );

        if (marked) {
          console.log(
            `Medication reminder notification sent: ${reminder._id}`
          );
        }
      } catch (error) {
        console.error(
          `Failed to process reminder ${reminder._id}:`,
          error.message
        );
      }
    }
  } catch (error) {
    console.error("Medication reminder service error:", error);
  } finally {
    isProcessing = false;
  }
}

// Start automatic reminder checking
function startMedicationReminderScheduler() {
  if (schedulerInterval) {
    return;
  }

  console.log("Medication reminder scheduler started");

  // Check immediately
  processDueMedicationReminders();

  // Check every 30 seconds
  schedulerInterval = setInterval(() => {
    processDueMedicationReminders();
  }, 30000);
}

// Stop scheduler
function stopMedicationReminderScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("Medication reminder scheduler stopped");
  }
}

module.exports = {
  processDueMedicationReminders,
  startMedicationReminderScheduler,
  stopMedicationReminderScheduler
};
