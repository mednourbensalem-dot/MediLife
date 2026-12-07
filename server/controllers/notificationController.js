
const {
  getUserNotifications,
  markNotificationAsRead
} = require("../models/Notification");

// GET /api/notifications
async function getMyNotifications(req, res) {
  try {
    const notifications = await getUserNotifications(req.user.id);

    return res.status(200).json({
      count: notifications.length,
      notifications
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      message: "Failed to retrieve notifications"
    });
  }
}

// PATCH /api/notifications/:id/read
async function markAsRead(req, res) {
  try {
    const notification = await markNotificationAsRead(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      message: "Notification marked as read",
      notification
    });
  } catch (error) {
    if (error.message === "Notification not found") {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    if (error.message && error.message.toLowerCase().includes("invalid")) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      message: "Failed to update notification"
    });
  }
}

module.exports = {
  getMyNotifications,
  markAsRead
};
