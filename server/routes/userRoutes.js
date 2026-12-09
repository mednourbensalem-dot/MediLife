const express = require("express");
const router = express.Router();

const {
  authenticateToken,
  requirePrimaryAdmin
} = require("../middleware/authMiddleware");

const {
  findUserById,
  publicUser
} = require("../models/User");

const {
  getUsers,
  createManagedUser,
  changeUserRole,
  changeUserAccess
} = require("../controllers/userController");

// GET /api/users/me
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.json({
      message: "Authenticated successfully",
      user: publicUser(user)
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not retrieve user"
    });
  }
});

// GET /api/users/admin
router.get(
  "/admin",
  authenticateToken,
  requirePrimaryAdmin,
  (req, res) => {
    res.json({
      message: "Welcome, administrator!"
    });
  }
);

// Admin access management
router.get("/", authenticateToken, requirePrimaryAdmin, getUsers);
router.post("/", authenticateToken, requirePrimaryAdmin, createManagedUser);
router.patch(
  "/:id/role",
  authenticateToken,
  requirePrimaryAdmin,
  changeUserRole
);
router.patch(
  "/:id/active",
  authenticateToken,
  requirePrimaryAdmin,
  changeUserAccess
);

module.exports = router;
