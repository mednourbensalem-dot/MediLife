
const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");

const {
  createRecord,
  getMyMedicalRecords,
  getMedicalRecord
} = require("../controllers/medicalRecordController");

// Create a medical record (doctor only; controller checks role)
router.post("/", authenticateToken, createRecord);

// Get records belonging to the logged-in user
router.get("/my", authenticateToken, getMyMedicalRecords);

// Get one medical record (ownership checked in controller)
router.get("/:id", authenticateToken, getMedicalRecord);

module.exports = router;
