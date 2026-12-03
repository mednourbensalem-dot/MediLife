
const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const { getDB } = require("../config/db");

const COLLECTION = "users";

const ROLES = ["patient", "doctor", "admin"];

// Create database indexes
async function createUserIndexes() {
  const users = getDB().collection(COLLECTION);

  await users.createIndex(
    { email: 1 },
    { unique: true }
  );

  await users.createIndex({ role: 1 });

  console.log("User indexes created successfully");
}

// Create a new user
async function createUser({ name, email, password, role = "patient" }) {
  if (!name || !email || !password) {
    throw new Error("Name, email and password are required");
  }

  if (password.length < 8) {
    throw new Error("Password must contain at least 8 characters");
  }

  if (!ROLES.includes(role)) {
    throw new Error("Invalid user role");
  }

  const users = getDB().collection(COLLECTION);

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await users.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = {
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const result = await users.insertOne(user);

  return findUserById(result.insertedId.toString());
}

// Find user by email
async function findUserByEmail(email) {
  return getDB()
    .collection(COLLECTION)
    .findOne({
      email: email.trim().toLowerCase()
    });
}

// Find user by ID
async function findUserById(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({
      _id: new ObjectId(id)
    });
}

// Remove password hash from public responses
function publicUser(user) {
  if (!user) return null;

  const { passwordHash, ...safeUser } = user;

  return safeUser;
}

module.exports = {
  ROLES,
  createUserIndexes,
  createUser,
  findUserByEmail,
  findUserById,
  publicUser
};
