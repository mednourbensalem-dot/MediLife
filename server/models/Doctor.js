
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { findUserById } = require("./User");

const COLLECTION = "doctors";

// Create database indexes
async function createDoctorIndexes() {
  const doctors = getDB().collection(COLLECTION);

  await doctors.createIndex(
    { userId: 1 },
    { unique: true }
  );

  await doctors.createIndex({ specialization: 1 });
  await doctors.createIndex({ isAvailable: 1 });

  console.log("Doctor indexes created successfully");
}

// Create a doctor profile
async function createDoctorProfile({
  userId,
  specialization,
  experience,
  consultationFee,
  bio = ""
}) {
  if (!userId || !specialization) {
    throw new Error("User ID and specialization are required");
  }

  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  if (
    !Number.isInteger(experience) ||
    experience < 0
  ) {
    throw new Error("Experience must be a non-negative integer");
  }

  if (
    typeof consultationFee !== "number" ||
    !Number.isFinite(consultationFee) ||
    consultationFee < 0
  ) {
    throw new Error("Invalid consultation fee");
  }

  if (typeof bio !== "string") {
    throw new Error("Bio must be a string");
  }

  const user = await findUserById(userId);

  if (!user || user.role !== "doctor") {
    throw new Error("A valid doctor user account is required");
  }

  const doctors = getDB().collection(COLLECTION);

  const existingProfile = await doctors.findOne({
    userId: new ObjectId(userId)
  });

  if (existingProfile) {
    throw new Error("Doctor profile already exists");
  }

  const doctor = {
    userId: new ObjectId(userId),
    specialization: specialization.trim(),
    experience,
    consultationFee,
    bio: bio.trim(),
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await doctors.insertOne(doctor);

  return findDoctorById(result.insertedId.toString());
}

// Find doctor profile by ID
async function findDoctorById(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({
      _id: new ObjectId(id)
    });
}

// Find doctor profile using user account ID
async function findDoctorByUserId(userId) {
  if (!ObjectId.isValid(userId)) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({
      userId: new ObjectId(userId)
    });
}

// List available doctors
async function getAvailableDoctors(specialization) {
  const filter = {
    isAvailable: true
  };

  if (specialization) {
    filter.specialization = {
      $regex: specialization.trim(),
      $options: "i"
    };
  }

  return getDB()
    .collection(COLLECTION)
    .find(filter)
    .sort({ experience: -1 })
    .toArray();
}

module.exports = {
  createDoctorIndexes,
  createDoctorProfile,
  findDoctorById,
  findDoctorByUserId,
  getAvailableDoctors
};
