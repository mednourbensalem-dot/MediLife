
const {
  createMedicalRecord,
  findMedicalRecordById,
  getPatientMedicalRecords,
  getDoctorMedicalRecords
} = require("../models/MedicalRecord");

const { findUserById } = require("../models/User");
const { findDoctorByUserId } = require("../models/Doctor");
const {
  hasPatientDoctorRelationship
} = require("../models/Appointment");

// POST /api/medical-records
// Only doctors can create medical records

async function createRecord(req, res) {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({
        message: "Only doctors can create medical records"
      });
    }

    const {
      patientId,
      diagnosis,
      symptoms,
      treatment,
      notes
    } = req.body;

    const patient = await findUserById(patientId);

    if (!patient || patient.role !== "patient") {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    const doctor = await findDoctorByUserId(req.user.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found"
      });
    }

    const hasRelationship = await hasPatientDoctorRelationship(
      doctor._id.toString(),
      patientId
    );

    if (!hasRelationship) {
      return res.status(403).json({
        message:
          "A non-cancelled appointment with this patient is required"
      });
    }

    const record = await createMedicalRecord({
      patientId,
      doctorId: doctor._id.toString(),
      diagnosis,
      symptoms,
      treatment,
      notes
    });

    return res.status(201).json({
      message: "Medical record created successfully",
      record
    });

  } catch (error) {
    if (
      error.message &&
      (
        error.message.toLowerCase().includes("invalid") ||
        error.message === "Diagnosis is required" ||
        error.message.includes("must be a string") ||
        error.message.includes("exceeds the maximum length")
      )
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Create medical record error:", error);

    return res.status(500).json({
      message: "Failed to create medical record"
    });
  }
}


// GET /api/medical-records/my
// Patients see their records; doctors see records they created
async function getMyMedicalRecords(req, res) {
  try {
    let records;

    if (req.user.role === "patient") {
      records = await getPatientMedicalRecords(req.user.id);
    } else if (req.user.role === "doctor") {
      const doctor = await findDoctorByUserId(req.user.id);

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor profile not found"
        });
      }

      records = await getDoctorMedicalRecords(doctor._id.toString());
    } else {
      return res.status(403).json({
        message: "You don't have permission to view these records"
      });
    }

    return res.status(200).json({
      count: records.length,
      records
    });
  } catch (error) {
    console.error("Get medical records error:", error);

    return res.status(500).json({
      message: "Failed to retrieve medical records"
    });
  }
}

// GET /api/medical-records/:id
// Only the patient concerned or the doctor who created it can view it
async function getMedicalRecord(req, res) {
  try {
    const record = await findMedicalRecordById(req.params.id);

    if (!record) {
      return res.status(404).json({
        message: "Medical record not found"
      });
    }

    let authorized = false;

    if (
      req.user.role === "patient" &&
      record.patientId.toString() === req.user.id
    ) {
      authorized = true;
    }

    if (req.user.role === "doctor") {
      const doctor = await findDoctorByUserId(req.user.id);

      authorized = !!doctor &&
        record.doctorId.toString() === doctor._id.toString();
    }

    if (!authorized) {
      return res.status(403).json({
        message: "You don't have permission to view this medical record"
      });
    }

    return res.status(200).json({ record });
  } catch (error) {
    if (error.message && error.message.toLowerCase().includes("invalid")) {
      return res.status(400).json({ message: error.message });
    }

    console.error("Get medical record error:", error);

    return res.status(500).json({
      message: "Failed to retrieve medical record"
    });
  }
}

module.exports = {
  createRecord,
  getMyMedicalRecords,
  getMedicalRecord
};
