
const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");

const {
  createMedicationRecord,
  getMyMedications,
  getMedication,
  updateMedicationRecord,
  deleteMedicationRecord
} = require("../controllers/medicationController");

// Create a medication (doctor only, checked in controller)
router.post("/", authenticateToken, createMedicationRecord);

// Get current user's medications
router.get("/my", authenticateToken, getMyMedications);

// Get one medication
router.get("/:id", authenticateToken, getMedication);

// Update medication (prescribing doctor only)
router.patch("/:id", authenticateToken, updateMedicationRecord);

// Delete medication (prescribing doctor only)
router.delete("/:id", authenticateToken, deleteMedicationRecord);

module.exports = router;
