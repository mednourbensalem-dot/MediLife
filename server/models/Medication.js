
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const COLLECTION = "medications";

const STATUSES = ["active", "completed", "discontinued"];

// Create database indexes
async function createMedicationIndexes() {
  const medications = getDB().collection(COLLECTION);

  await medications.createIndex({ patientId: 1, createdAt: -1 });
  await medications.createIndex({ doctorId: 1, createdAt: -1 });
  await medications.createIndex({ patientId: 1, status: 1 });

  console.log("Medication indexes created successfully");
}

// Create a medication
async function createMedication({
  patientId,
  doctorId,
  name,
  dosage,
  frequency,
  startDate,
  endDate = null,
  instructions = ""
}) {
  if (!ObjectId.isValid(patientId) || !ObjectId.isValid(doctorId)) {
    throw new Error("Invalid patient or doctor ID");
  }

  if (
    typeof name !== "string" || !name.trim() ||
    typeof dosage !== "string" || !dosage.trim() ||
    typeof frequency !== "string" || !frequency.trim()
  ) {
    throw new Error("Name, dosage and frequency are required");
  }

  const parsedStartDate = new Date(startDate);

  if (!startDate || Number.isNaN(parsedStartDate.getTime())) {
    throw new Error("A valid start date is required");
  }

  let parsedEndDate = null;

  if (endDate !== null && endDate !== "") {
    parsedEndDate = new Date(endDate);

    if (
      Number.isNaN(parsedEndDate.getTime()) ||
      parsedEndDate < parsedStartDate
    ) {
      throw new Error("Invalid end date");
    }
  }

  if (typeof instructions !== "string") {
    throw new Error("Instructions must be text");
  }

  const medication = {
    patientId: new ObjectId(patientId),
    doctorId: new ObjectId(doctorId),
    name: name.trim(),
    dosage: dosage.trim(),
    frequency: frequency.trim(),
    startDate: parsedStartDate,
    endDate: parsedEndDate,
    instructions: instructions.trim(),
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await getDB()
    .collection(COLLECTION)
    .insertOne(medication);

  return {
    _id: result.insertedId,
    ...medication
  };
}

// Find one medication by ID
async function findMedicationById(id) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid medication ID");
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
}

// Get all medications belonging to a patient
async function getPatientMedications(patientId) {
  if (!ObjectId.isValid(patientId)) {
    throw new Error("Invalid patient ID");
  }

  return getDB()
    .collection(COLLECTION)
    .find({ patientId: new ObjectId(patientId) })
    .sort({ createdAt: -1 })
    .toArray();
}

// Get medications prescribed by a doctor
async function getDoctorMedications(doctorId) {
  if (!ObjectId.isValid(doctorId)) {
    throw new Error("Invalid doctor ID");
  }

  return getDB()
    .collection(COLLECTION)
    .find({ doctorId: new ObjectId(doctorId) })
    .sort({ createdAt: -1 })
    .toArray();
}

// Update medication details
async function updateMedication(id, updates) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid medication ID");
  }

  const allowedFields = [
    "name",
    "dosage",
    "frequency",
    "startDate",
    "endDate",
    "instructions",
    "status"
  ];

  const updateData = {};

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      updateData[field] = updates[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("No valid fields provided for update");
  }

  for (const field of ["name", "dosage", "frequency"]) {
    if (
      updateData[field] !== undefined &&
      (typeof updateData[field] !== "string" || !updateData[field].trim())
    ) {
      throw new Error(`${field} cannot be empty`);
    }

    if (typeof updateData[field] === "string") {
      updateData[field] = updateData[field].trim();
    }
  }

  if (
    updateData.instructions !== undefined &&
    typeof updateData.instructions !== "string"
  ) {
    throw new Error("Instructions must be text");
  }

  if (typeof updateData.instructions === "string") {
    updateData.instructions = updateData.instructions.trim();
  }

  if (
    updateData.status !== undefined &&
    !STATUSES.includes(updateData.status)
  ) {
    throw new Error("Invalid medication status");
  }

  for (const field of ["startDate", "endDate"]) {
    if (updateData[field] !== undefined) {
      if (updateData[field] === null && field === "endDate") {
        continue;
      }

      const date = new Date(updateData[field]);

      if (Number.isNaN(date.getTime())) {
        throw new Error(`Invalid ${field}`);
      }

      updateData[field] = date;
    }
  }

  const medications = getDB().collection(COLLECTION);

  const current = await medications.findOne({
    _id: new ObjectId(id)
  });

  if (!current) {
    throw new Error("Medication not found");
  }

  const finalStartDate = updateData.startDate || current.startDate;
  const finalEndDate =
    updateData.endDate !== undefined
      ? updateData.endDate
      : current.endDate;

  if (finalEndDate && finalEndDate < finalStartDate) {
    throw new Error("End date cannot be before start date");
  }

  updateData.updatedAt = new Date();

  await medications.updateOne(
    { _id: new ObjectId(id) },
    { $set: updateData }
  );

  return medications.findOne({ _id: new ObjectId(id) });
}

// Delete a medication
async function deleteMedication(id) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid medication ID");
  }

  const result = await getDB()
    .collection(COLLECTION)
    .deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount === 0) {
    throw new Error("Medication not found");
  }

  return true;
}

module.exports = {
  createMedicationIndexes,
  createMedication,
  findMedicationById,
  getPatientMedications,
  getDoctorMedications,
  updateMedication,
  deleteMedication
};
