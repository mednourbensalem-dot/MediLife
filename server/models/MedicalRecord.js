
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const COLLECTION = "medicalRecords";

// Create database indexes
async function createMedicalRecordIndexes() {
  const records = getDB().collection(COLLECTION);

  await records.createIndex({ patientId: 1, createdAt: -1 });
  await records.createIndex({ doctorId: 1, createdAt: -1 });

  console.log("Medical record indexes created successfully");
}

// Create a medical record
async function createMedicalRecord({
  patientId,
  doctorId,
  diagnosis,
  symptoms = "",
  treatment = "",
  notes = ""
}) {
  // Validate IDs
  if (
    !ObjectId.isValid(patientId) ||
    !ObjectId.isValid(doctorId)
  ) {
    throw new Error("Invalid patient or doctor ID");
  }

  // Validate required diagnosis
  if (
    diagnosis === undefined ||
    diagnosis === null ||
    diagnosis === ""
  ) {
    throw new Error("Diagnosis is required");
  }

  if (typeof diagnosis !== "string") {
    throw new Error("diagnosis must be a string");
  }

  if (!diagnosis.trim()) {
    throw new Error("Diagnosis is required");
  }

  // Validate optional text fields
  const optionalFields = {
    symptoms,
    treatment,
    notes
  };

  for (const [field, value] of Object.entries(optionalFields)) {
    if (typeof value !== "string") {
      throw new Error(`${field} must be a string`);
    }
  }

  // All fields
  const fields = {
    diagnosis,
    symptoms,
    treatment,
    notes
  };

  // Maximum length limits
  const limits = {
    diagnosis: 500,
    symptoms: 2000,
    treatment: 2000,
    notes: 5000
  };

  for (const [field, value] of Object.entries(fields)) {
    if (value.length > limits[field]) {
      throw new Error(
        `${field} exceeds the maximum length of ${limits[field]} characters`
      );
    }
  }

  // Build medical record
  const record = {
    patientId: new ObjectId(patientId),
    doctorId: new ObjectId(doctorId),
    diagnosis: diagnosis.trim(),
    symptoms: symptoms.trim(),
    treatment: treatment.trim(),
    notes: notes.trim(),
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Save to MongoDB
  const result = await getDB()
    .collection(COLLECTION)
    .insertOne(record);

  return {
    _id: result.insertedId,
    ...record
  };
}

// Find medical record by ID
async function findMedicalRecordById(id) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid medical record ID");
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
}

// Get all records belonging to a patient
async function getPatientMedicalRecords(patientId) {
  if (!ObjectId.isValid(patientId)) {
    throw new Error("Invalid patient ID");
  }

  return getDB()
    .collection(COLLECTION)
    .find({ patientId: new ObjectId(patientId) })
    .sort({ createdAt: -1 })
    .toArray();
}

// Get records created by a doctor
async function getDoctorMedicalRecords(doctorId) {
  if (!ObjectId.isValid(doctorId)) {
    throw new Error("Invalid doctor ID");
  }

  return getDB()
    .collection(COLLECTION)
    .find({ doctorId: new ObjectId(doctorId) })
    .sort({ createdAt: -1 })
    .toArray();
}

module.exports = {
  createMedicalRecordIndexes,
  createMedicalRecord,
  findMedicalRecordById,
  getPatientMedicalRecords,
  getDoctorMedicalRecords
};
