
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const COLLECTION = "notifications";

// Create database indexes
async function createNotificationIndexes() {
  const notifications = getDB().collection(COLLECTION);

  await notifications.createIndex({
    recipientId: 1,
    createdAt: -1
  });

  await notifications.createIndex({
    recipientId: 1,
    isRead: 1
  });

  // Unique index: one notification per medication reminder
  await notifications.createIndex(
    { relatedMedicationReminderId: 1 },
    {
      unique: true,
      partialFilterExpression: {
        relatedMedicationReminderId: { $type: "objectId" }
      }
    }
  );

  console.log("Notification indexes created successfully");
}

// Create a notification
async function createNotification({
  recipientId,
  type,
  title,
  message,
  relatedAppointmentId = null,
  relatedMedicationReminderId = null
}) {
  // Validate recipient ID
  if (!ObjectId.isValid(recipientId)) {
    throw new Error("Invalid recipient ID");
  }

  // Validate required fields
  const requiredFields = { type, title, message };

  for (const [field, value] of Object.entries(requiredFields)) {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`Notification ${field} is required and must be a string`);
    }
  }

  // Validate maximum lengths
  const limits = {
    type: 100,
    title: 200,
    message: 2000
  };

  for (const [field, value] of Object.entries(requiredFields)) {
    if (value.length > limits[field]) {
      throw new Error(
        `Notification ${field} exceeds ${limits[field]} characters`
      );
    }
  }

  // Validate optional appointment ID
  if (
    relatedAppointmentId !== null &&
    !ObjectId.isValid(relatedAppointmentId)
  ) {
    throw new Error("Invalid appointment ID");
  }

  // Validate optional medication reminder ID
  if (
    relatedMedicationReminderId !== null &&
    !ObjectId.isValid(relatedMedicationReminderId)
  ) {
    throw new Error("Invalid medication reminder ID");
  }

  const notification = {
    recipientId: new ObjectId(recipientId),
    type: type.trim(),
    title: title.trim(),
    message: message.trim(),
    relatedAppointmentId: relatedAppointmentId
      ? new ObjectId(relatedAppointmentId)
      : null,
    relatedMedicationReminderId: relatedMedicationReminderId
      ? new ObjectId(relatedMedicationReminderId)
      : null,
    isRead: false,
    createdAt: new Date()
  };

  const notifications = getDB().collection(COLLECTION);

  // Avoid duplicate medication reminder notifications
  if (notification.relatedMedicationReminderId) {
    const filter = {
      relatedMedicationReminderId:
        notification.relatedMedicationReminderId
    };

    try {
      await notifications.updateOne(
        filter,
        { $setOnInsert: notification },
        { upsert: true }
      );
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }
    }

    return notifications.findOne(filter);
  }

  // Normal notification creation
  const result = await notifications.insertOne(notification);

  return getNotificationById(result.insertedId.toString());
}

// Find notification by ID
async function getNotificationById(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
}

// Get notifications for one user
async function getUserNotifications(userId) {
  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  return getDB()
    .collection(COLLECTION)
    .find({ recipientId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .toArray();
}

// Mark a notification as read
async function markNotificationAsRead(notificationId, userId) {
  if (
    !ObjectId.isValid(notificationId) ||
    !ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid ID");
  }

  const result = await getDB()
    .collection(COLLECTION)
    .updateOne(
      {
        _id: new ObjectId(notificationId),
        recipientId: new ObjectId(userId)
      },
      {
        $set: { isRead: true }
      }
    );

  if (result.matchedCount === 0) {
    throw new Error("Notification not found");
  }

  return getNotificationById(notificationId);
}

module.exports = {
  createNotificationIndexes,
  createNotification,
  getNotificationById,
  getUserNotifications,
  markNotificationAsRead
};
