
const express = require("express");
const router = express.Router();

const {
  createProfile,
  getDoctors,
  getDoctor,
  getMyProfile
} = require("../controllers/doctorController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Specific routes first
router.get("/me", authenticateToken, authorizeRoles("doctor"), getMyProfile);

router.post("/profile", authenticateToken, authorizeRoles("doctor"), createProfile);

// Public routes
router.get("/", getDoctors);
router.get("/:id", getDoctor);

module.exports = router;
