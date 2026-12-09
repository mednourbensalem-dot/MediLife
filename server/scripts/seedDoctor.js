
require("dotenv").config();

const { connectDB } = require("../config/db");

const {
  createUser,
  findUserByEmail,
  createUserIndexes
} = require("../models/User");

const {
  createDoctorIndexes,
  createDoctorProfile,
  findDoctorByUserId
} = require("../models/Doctor");

async function seedDoctor() {
  try {
    await connectDB();

    await createUserIndexes();
    await createDoctorIndexes();

    const email = process.env.DOCTOR_EMAIL;
    const password = process.env.DOCTOR_PASSWORD;
    const name = process.env.DOCTOR_NAME;

    if (!email || !password || !name) {
      throw new Error("Doctor environment variables are required");
    }

    let user = await findUserByEmail(email);

    if (!user) {
      user = await createUser({
        name,
        email,
        password,
        role: "doctor",
        active: true
      });
      console.log("Doctor user account created");
    } else if (user.role !== "doctor") {
      throw new Error("This email already belongs to a non-doctor account");
    } else {
      console.log("Doctor user account already exists");
    }

    let profile = await findDoctorByUserId(user._id.toString());

    if (!profile) {
      profile = await createDoctorProfile({
        userId: user._id.toString(),
        specialization: "Cardiology",
        experience: 5,
        consultationFee: 80,
        bio: "Development doctor profile for MediLife testing."
      });

      console.log("Doctor profile created");
    } else {
      console.log("Doctor profile already exists");
    }

    console.log("Doctor seed completed successfully");
    console.log("Email:", user.email);
    console.log("Role:", user.role);

  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    process.exit();
  }
}

seedDoctor();
