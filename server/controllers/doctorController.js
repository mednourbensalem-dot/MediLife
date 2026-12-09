
const {
  createDoctorProfile,
  findDoctorById,
  findDoctorByUserId,
  getAvailableDoctors
} = require("../models/Doctor");

const { findUserById } = require("../models/User");

// Create doctor profile
async function createProfile(req, res) {
  try {
    const doctor = await createDoctorProfile({
      userId: req.user.id,
      specialization: req.body.specialization,
      experience: req.body.experience,
      consultationFee: req.body.consultationFee,
      bio: req.body.bio || ""
    });

    res.status(201).json({
      message: "Doctor profile created successfully",
      doctor
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

// Get all available doctors
async function getDoctors(req, res) {
  try {
    const doctors = await getAvailableDoctors(req.query.specialization);

    res.json({
      count: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve doctors" });
  }
}

// Get doctor by profile ID
async function getDoctor(req, res) {
  try {
    const doctor = await findDoctorById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const user = await findUserById(doctor.userId.toString());

    res.json({
      doctor: {
        ...doctor,
        user: user
          ? { name: user.name, role: user.role }
          : null
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve doctor" });
  }
}

// Get current doctor's profile
async function getMyProfile(req, res) {
  try {
    const doctor = await findDoctorByUserId(req.user.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    res.json({ doctor });
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve profile" });
  }
}

module.exports = {
  createProfile,
  getDoctors,
  getDoctor,
  getMyProfile
};
