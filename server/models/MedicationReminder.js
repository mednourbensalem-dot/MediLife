
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const COLLECTION = "medicationReminders";

const REMINDER_STATUSES = [
  "pending",
  "completed",
  "missed"
];

// Create database indexes
async function createMedicationReminderIndexes() {
  const reminders = getDB().collection(COLLECTION);

  await reminders.createIndex({
    patientId: 1,
    scheduledAt: 1
  });

  await reminders.createIndex({
    medicationId: 1,
    scheduledAt: 1
  });

  await reminders.createIndex({
    status: 1,
    scheduledAt: 1
  });

  await reminders.createIndex({
    status: 1,
    notificationSentAt: 1,
    scheduledAt: 1
  });

  console.log("Medication reminder indexes created successfully");
}

// Create a medication reminder
async function createMedicationReminder({
  patientId,
  medicationId,
  scheduledAt
}) {
  if (
    !ObjectId.isValid(patientId) ||
    !ObjectId.isValid(medicationId)
  ) {
    throw new Error("Invalid patient or medication ID");
  }

  const parsedDate = new Date(scheduledAt);

  if (!scheduledAt || Number.isNaN(parsedDate.getTime())) {
    throw new Error("A valid reminder date is required");
  }

  if (parsedDate <= new Date()) {
    throw new Error("Reminder date must be in the future");
  }

  const reminder = {
    patientId: new ObjectId(patientId),
    medicationId: new ObjectId(medicationId),
    scheduledAt: parsedDate,
    status: "pending",
    completedAt: null,
    notificationSentAt: null,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await getDB()
    .collection(COLLECTION)
    .insertOne(reminder);

  return {
    _id: result.insertedId,
    ...reminder
  };
}

// Find a reminder by ID
async function findMedicationReminderById(id) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid reminder ID");
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
}

// Get all reminders for a patient
async function getPatientMedicationReminders(patientId) {
  if (!ObjectId.isValid(patientId)) {
    throw new Error("Invalid patient ID");
  }

  return getDB()
    .collection(COLLECTION)
    .find({ patientId: new ObjectId(patientId) })
    .sort({ scheduledAt: 1 })
    .toArray();
}

// Get due reminders not yet notified
async function getDueMedicationReminders() {
  return getDB()
    .collection(COLLECTION)
    .find({
      status: "pending",
      notificationSentAt: null,
      scheduledAt: { $lte: new Date() }
    })
    .toArray();
}

// Get reminders overdue by more than 60 minutes
async function getMissedMedicationReminders() {
  const missedBefore = new Date(Date.now() - 60 * 60 * 1000);

  return getDB()
    .collection(COLLECTION)
    .find({
      status: "pending",
      scheduledAt: { $lte: missedBefore }
    })
    .toArray();
}

// Mark a reminder as missed
async function markMedicationReminderAsMissed(id) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid reminder ID");
  }

  const result = await getDB()
    .collection(COLLECTION)
    .updateOne(
      {
        _id: new ObjectId(id),
        status: "pending"
      },
      {
        $set: {
          status: "missed",
          updatedAt: new Date()
        }
      }
    );

  return result.modifiedCount === 1;
}

// Mark notification as sent
async function markReminderNotificationSent(id) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid reminder ID");
  }

  const result = await getDB()
    .collection(COLLECTION)
    .updateOne(
      {
        _id: new ObjectId(id),
        status: "pending",
        notificationSentAt: null
      },
      {
        $set: {
          notificationSentAt: new Date(),
          updatedAt: new Date()
        }
      }
    );

  return result.modifiedCount === 1;
}

// Update reminder status
async function updateMedicationReminderStatus(id, status) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid reminder ID");
  }

  if (!REMINDER_STATUSES.includes(status)) {
    throw new Error("Invalid reminder status");
  }

  const reminders = getDB().collection(COLLECTION);

  const updateData = {
    status,
    updatedAt: new Date(),
    completedAt: status === "completed" ? new Date() : null
  };

  const result = await reminders.updateOne(
    { _id: new ObjectId(id) },
    { $set: updateData }
  );

  if (result.matchedCount === 0) {
    throw new Error("Reminder not found");
  }

  return reminders.findOne({
    _id: new ObjectId(id)
  });
}

module.exports = {
  createMedicationReminderIndexes,
  createMedicationReminder,
  findMedicationReminderById,
  getPatientMedicationReminders,
  getDueMedicationReminders,
  markReminderNotificationSent,
  getMissedMedicationReminders,
  markMedicationReminderAsMissed,
  updateMedicationReminderStatus
};
