
const express = require("express");

const router = express.Router();

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

const {
  findUserById,
  publicUser
} = require("../models/User");

// GET /api/users/me
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "Authenticated successfully",
      user: publicUser(user)
    });

  } catch (error) {
    res.status(500).json({
      message: "Could not retrieve user"
    });
  }
});

// GET /api/users/admin
router.get(
  "/admin",
  authenticateToken,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      message: "Welcome, administrator!"
    });
  }
);

module.exports = router;
