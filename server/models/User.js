const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const { getDB } = require("../config/db");

const COLLECTION = "users";
const ROLES = ["patient", "doctor", "admin"];
const PRIMARY_ADMIN_FALLBACK = "mednourbensalem3@gmail.com";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function primaryAdminEmail() {
  return String(process.env.ADMIN_EMAIL || PRIMARY_ADMIN_FALLBACK)
    .trim()
    .toLowerCase();
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function createUserIndexes() {
  const users = getDB().collection(COLLECTION);

  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ role: 1 });
  await users.createIndex({ active: 1 });

  console.log("User indexes created successfully");
}

async function createUser({
  name,
  email,
  password,
  role = "patient",
  active = false
}) {
  if (!name || !email || !password) {
    throw new Error("Name, email and password are required");
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    throw new Error("Invalid input format");
  }

  const cleanName = name.trim();
  const normalizedEmail = normalizeEmail(email);

  if (cleanName.length < 2 || cleanName.length > 80) {
    throw new Error("Name must contain between 2 and 80 characters");
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error("Invalid email address");
  }

  if (password.length < 8 || password.length > 72) {
    throw new Error("Password must contain between 8 and 72 characters");
  }

  if (!ROLES.includes(role)) {
    throw new Error("Invalid user role");
  }

  if (role === "admin" && normalizedEmail !== primaryAdminEmail()) {
    throw new Error("Only the primary administrator can have admin access");
  }

  if (normalizedEmail === primaryAdminEmail() && role !== "admin") {
    throw new Error("This email is reserved for the primary administrator");
  }

  const users = getDB().collection(COLLECTION);

  const existingUser = await users.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();

  const user = {
    name: cleanName,
    email: normalizedEmail,
    passwordHash,
    role,
    active: active === true,
    createdAt: now,
    updatedAt: now
  };

  const result = await users.insertOne(user);

  return findUserById(result.insertedId.toString());
}

async function findUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ email: normalizedEmail });
}

async function findUserById(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
}

async function listUsers() {
  return getDB()
    .collection(COLLECTION)
    .find({}, { projection: { passwordHash: 0 } })
    .sort({ createdAt: -1, name: 1 })
    .toArray();
}

async function updateUserRole(id, role) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid user ID");
  }

  if (!["patient", "doctor"].includes(role)) {
    throw new Error("Role must be patient or doctor");
  }

  const user = await findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.email === primaryAdminEmail() || user.role === "admin") {
    throw new Error("The primary administrator role cannot be changed");
  }

  await getDB()
    .collection(COLLECTION)
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: { role, updatedAt: new Date() } }
    );

  return findUserById(id);
}

async function setUserActive(id, active) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid user ID");
  }

  const user = await findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.email === primaryAdminEmail()) {
    throw new Error("The primary administrator cannot be deactivated");
  }

  await getDB()
    .collection(COLLECTION)
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: { active: active === true, updatedAt: new Date() } }
    );

  return findUserById(id);
}

async function ensurePrimaryAdmin() {
  const users = getDB().collection(COLLECTION);
  const email = primaryAdminEmail();

  // Accounts created before the access flag existed are active accounts.
  await users.updateMany(
    { active: { $exists: false } },
    { $set: { active: true, updatedAt: new Date() } }
  );

  const existing = await users.findOne({ email });

  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          role: "admin",
          active: true,
          updatedAt: new Date()
        }
      }
    );
  } else {
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 8) {
      console.warn(
        `Primary admin ${email} does not exist. Set ADMIN_PASSWORD once, then restart to create it.`
      );
      return null;
    }

    await createUser({
      name: process.env.ADMIN_NAME || "Med Nour Ben Salem",
      email,
      password,
      role: "admin",
      active: true
    });
  }

  // The product has exactly one administrator: ADMIN_EMAIL.
  const demoted = await users.updateMany(
    { role: "admin", email: { $ne: email } },
    { $set: { role: "patient", updatedAt: new Date() } }
  );

  if (demoted.modifiedCount > 0) {
    console.warn(
      `Demoted ${demoted.modifiedCount} other admin account(s) to patient.`
    );
  }

  console.log(`Primary administrator enforced: ${email}`);
  return findUserByEmail(email);
}

function publicUser(user) {
  if (!user) return null;

  const { passwordHash, ...safeUser } = user;

  return safeUser;
}

module.exports = {
  ROLES,
  primaryAdminEmail,
  createUserIndexes,
  createUser,
  findUserByEmail,
  findUserById,
  listUsers,
  updateUserRole,
  setUserActive,
  ensurePrimaryAdmin,
  publicUser
};
