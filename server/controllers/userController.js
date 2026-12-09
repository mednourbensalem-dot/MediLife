const {
  createUser,
  findUserById,
  listUsers,
  publicUser,
  setUserActive,
  updateUserRole
} = require("../models/User");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getUsers(req, res) {
  try {
    const users = await listUsers();

    return res.status(200).json({
      count: users.length,
      users: users.map(publicUser)
    });
  } catch (error) {
    console.error("List users error:", error.message);

    return res.status(500).json({
      message: "Could not retrieve users"
    });
  }
}

async function createManagedUser(req, res) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Name, email, password and role are required"
      });
    }

    if (!["patient", "doctor"].includes(role)) {
      return res.status(400).json({
        message: "Role must be patient or doctor"
      });
    }

    if (!EMAIL_PATTERN.test(String(email).trim().toLowerCase())) {
      return res.status(400).json({
        message: "Enter a valid email address"
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const user = await createUser({
      name,
      email,
      password,
      role,
      active: true
    });

    return res.status(201).json({
      message: "Account created",
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000 || error.message === "Email already registered") {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    if (
      error.message.includes("Name must") ||
      error.message.includes("Password must") ||
      error.message === "Invalid email address" ||
      error.message === "Invalid user role"
    ) {
      return res.status(400).json({ message: error.message });
    }

    console.error("Create managed user error:", error.message);

    return res.status(500).json({
      message: "Could not create the account"
    });
  }
}

async function changeUserRole(req, res) {
  try {
    const { role } = req.body;

    if (!["patient", "doctor"].includes(role)) {
      return res.status(400).json({
        message: "Role must be patient or doctor"
      });
    }

    if (req.params.id === req.user.id) {
      return res.status(400).json({
        message: "You cannot change your own role"
      });
    }

    const user = await updateUserRole(req.params.id, role);

    return res.status(200).json({
      message: "Role updated",
      user: publicUser(user)
    });
  } catch (error) {
    if (error.message === "User not found") {
      return res.status(404).json({ message: error.message });
    }

    if (
      error.message === "Invalid user ID" ||
      error.message === "Role must be patient or doctor"
    ) {
      return res.status(400).json({ message: error.message });
    }

    if (error.message.includes("primary administrator")) {
      return res.status(403).json({ message: error.message });
    }

    console.error("Change role error:", error.message);

    return res.status(500).json({
      message: "Could not update the role"
    });
  }
}

async function changeUserAccess(req, res) {
  try {
    if (typeof req.body.active !== "boolean") {
      return res.status(400).json({
        message: "active must be true or false"
      });
    }

    if (req.params.id === req.user.id) {
      return res.status(400).json({
        message: "You cannot change your own access"
      });
    }

    const user = await setUserActive(req.params.id, req.body.active);

    return res.status(200).json({
      message: req.body.active ? "Account activated" : "Account deactivated",
      user: publicUser(user)
    });
  } catch (error) {
    if (error.message === "User not found") {
      return res.status(404).json({ message: error.message });
    }

    if (error.message === "Invalid user ID") {
      return res.status(400).json({ message: error.message });
    }

    if (error.message.includes("primary administrator")) {
      return res.status(403).json({ message: error.message });
    }

    console.error("Change access error:", error.message);

    return res.status(500).json({
      message: "Could not update access"
    });
  }
}

module.exports = {
  getUsers,
  createManagedUser,
  changeUserRole,
  changeUserAccess
};
