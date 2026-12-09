function validateEnv() {
  const problems = [];
  const warnings = [];

  if (!process.env.MONGODB_URI) {
    problems.push("MONGODB_URI is required");
  }

  if (!process.env.JWT_SECRET) {
    problems.push("JWT_SECRET is required");
  } else if (process.env.JWT_SECRET.length < 32) {
    problems.push("JWT_SECRET must contain at least 32 characters");
  }

  const adminEmail = String(
    process.env.ADMIN_EMAIL || "mednourbensalem3@gmail.com"
  ).trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    problems.push("ADMIN_EMAIL must be a valid email address");
  }

  if (
    process.env.NODE_ENV === "production" &&
    !process.env.CORS_ORIGINS &&
    !process.env.FRONTEND_URL
  ) {
    warnings.push(
      "CORS_ORIGINS is not set. Browser requests from another origin will be blocked."
    );
  }

  if (problems.length > 0) {
    throw new Error(`Invalid environment: ${problems.join("; ")}`);
  }

  warnings.forEach((warning) => console.warn(`Environment warning: ${warning}`));
}

module.exports = { validateEnv };
