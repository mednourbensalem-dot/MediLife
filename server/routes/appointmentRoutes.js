
const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getMyAppointments,
  getDoctorMyAppointments,
  getAppointment,
  cancelMyAppointment
} = require("../controllers/appointmentController");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Patient routes
router.post(
  "/",
  authenticateToken,
  authorizeRoles("patient"),
  bookAppointment
);

router.get(
  "/my",
  authenticateToken,
  authorizeRoles("patient"),
  getMyAppointments
);

// Doctor routes
router.get(
  "/doctor/my",
  authenticateToken,
  authorizeRoles("doctor"),
  getDoctorMyAppointments
);

// Patient or doctor can cancel an appointment
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("patient", "doctor"),
  cancelMyAppointment
);

// Authenticated users can request an appointment.
// Ownership and admin permissions are checked in the controller.
router.get(
  "/:id",
  authenticateToken,
  getAppointment
);

module.exports = router;
