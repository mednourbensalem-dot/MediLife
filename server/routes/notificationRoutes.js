const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  markAsRead
} = require("../controllers/notificationController");

router.get("/", authenticateToken, getMyNotifications);

router.patch("/:id/read", authenticateToken, markAsRead);

module.exports = router;