
const {
  createMedication,
  findMedicationById,
  getPatientMedications,
  getDoctorMedications,
  updateMedication,
  deleteMedication
} = require("../models/Medication");

const { findUserById } = require("../models/User");
const { findDoctorByUserId } = require("../models/Doctor");

// Create medication (doctors only)
async function createMedicationRecord(req, res) {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({
        message: "Only doctors can prescribe medications"
      });
    }

    const {
      patientId,
      name,
      dosage,
      frequency,
      startDate,
      endDate,
      instructions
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

    const medication = await createMedication({
      patientId,
      doctorId: doctor._id.toString(),
      name,
      dosage,
      frequency,
      startDate,
      endDate,
      instructions
    });

    return res.status(201).json({
      message: "Medication prescribed successfully",
      medication
    });
  } catch (error) {
    if (
      error.message &&
      (
        error.message.toLowerCase().includes("invalid") ||
        error.message.includes("required") ||
        error.message.includes("cannot") ||
        error.message.includes("must be")
      )
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Create medication error:", error);

    return res.status(500).json({
      message: "Failed to prescribe medication"
    });
  }
}

// Get current user's medications
async function getMyMedications(req, res) {
  try {
    let medications;

    if (req.user.role === "patient") {
      medications = await getPatientMedications(req.user.id);
    } else if (req.user.role === "doctor") {
      const doctor = await findDoctorByUserId(req.user.id);

      if (!doctor) {
        return res.status(404).json({
          message: "Doctor profile not found"
        });
      }

      medications = await getDoctorMedications(
        doctor._id.toString()
      );
    } else {
      return res.status(403).json({
        message: "You don't have permission to view these medications"
      });
    }

    return res.status(200).json({
      count: medications.length,
      medications
    });
  } catch (error) {
    console.error("Get medications error:", error);

    return res.status(500).json({
      message: "Failed to retrieve medications"
    });
  }
}

// Get one medication (patient or prescribing doctor only)
async function getMedication(req, res) {
  try {
    const medication = await findMedicationById(req.params.id);

    if (!medication) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    let authorized = false;

    if (
      req.user.role === "patient" &&
      medication.patientId.toString() === req.user.id
    ) {
      authorized = true;
    }

    if (req.user.role === "doctor") {
      const doctor = await findDoctorByUserId(req.user.id);

      authorized =
        !!doctor &&
        medication.doctorId.toString() === doctor._id.toString();
    }

    if (!authorized) {
      return res.status(403).json({
        message: "You don't have permission to view this medication"
      });
    }

    return res.status(200).json({ medication });
  } catch (error) {
    if (error.message && error.message.toLowerCase().includes("invalid")) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Get medication error:", error);

    return res.status(500).json({
      message: "Failed to retrieve medication"
    });
  }
}

// Update medication (prescribing doctor only)
async function updateMedicationRecord(req, res) {
  try {
    const medication = await findMedicationById(req.params.id);

    if (!medication) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    if (req.user.role !== "doctor") {
      return res.status(403).json({
        message: "Only doctors can update medications"
      });
    }

    const doctor = await findDoctorByUserId(req.user.id);

    if (
      !doctor ||
      medication.doctorId.toString() !== doctor._id.toString()
    ) {
      return res.status(403).json({
        message: "You don't have permission to update this medication"
      });
    }

    const updatedMedication = await updateMedication(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: "Medication updated successfully",
      medication: updatedMedication
    });
  } catch (error) {
    if (error.message === "Medication not found") {
      return res.status(404).json({
        message: error.message
      });
    }

    if (
      error.message &&
      (
        error.message.toLowerCase().includes("invalid") ||
        error.message.includes("empty") ||
        error.message.includes("before") ||
        error.message.includes("provided") ||
        error.message.includes("must be")
      )
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Update medication error:", error);

    return res.status(500).json({
      message: "Failed to update medication"
    });
  }
}

// Delete medication (prescribing doctor only)
async function deleteMedicationRecord(req, res) {
  try {
    const medication = await findMedicationById(req.params.id);

    if (!medication) {
      return res.status(404).json({
        message: "Medication not found"
      });
    }

    if (req.user.role !== "doctor") {
      return res.status(403).json({
        message: "Only doctors can delete medications"
      });
    }

    const doctor = await findDoctorByUserId(req.user.id);

    if (
      !doctor ||
      medication.doctorId.toString() !== doctor._id.toString()
    ) {
      return res.status(403).json({
        message: "You don't have permission to delete this medication"
      });
    }

    await deleteMedication(req.params.id);

    return res.status(200).json({
      message: "Medication deleted successfully"
    });
  } catch (error) {
    if (error.message === "Medication not found") {
      return res.status(404).json({
        message: error.message
      });
    }

    if (error.message && error.message.toLowerCase().includes("invalid")) {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Delete medication error:", error);

    return res.status(500).json({
      message: "Failed to delete medication"
    });
  }
}

module.exports = {
  createMedicationRecord,
  getMyMedications,
  getMedication,
  updateMedicationRecord,
  deleteMedicationRecord
};
