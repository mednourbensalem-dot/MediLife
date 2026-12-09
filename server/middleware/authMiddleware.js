const jwt = require("jsonwebtoken");

const { findUserById, primaryAdminEmail } = require("../models/User");

// Verify the token, then load the current role from the database.
// A role change or deactivation applies immediately, even with an old token.
async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Authentication token required."
    });
  }

  const token = authHeader.slice("Bearer ".length).trim();

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }

  try {
    const user = await findUserById(decoded.sub);

    if (!user || user.active === false) {
      return res.status(401).json({
        message: "Account is inactive or no longer exists"
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email
    };

    return next();
  } catch (error) {
    console.error("Authentication lookup failed:", error.message);

    return res.status(500).json({
      message: "Could not verify the account"
    });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You don't have permission to access this resource"
      });
    }

    return next();
  };
}

function requirePrimaryAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  if (
    req.user.role !== "admin" ||
    req.user.email !== primaryAdminEmail()
  ) {
    return res.status(403).json({
      message: "Only the primary administrator can manage access"
    });
  }

  return next();
}

module.exports = {
  authenticateToken,
  authorizeRoles,
  requirePrimaryAdmin
};
