
const { ObjectId } = require("mongodb");
const { getDB, getClient } = require("../config/db");
const { findUserById } = require("./User");
const {
  findDoctorById,
  findDoctorByUserId
} = require("./Doctor");

const COLLECTION = "appointments";
const APPOINTMENT_DURATION = 30;

// Create database indexes
async function createAppointmentIndexes() {
  const appointments = getDB().collection(COLLECTION);

  await appointments.createIndex(
    { doctorId: 1, startAt: 1 },
    {
      unique: true,
      partialFilterExpression: { status: "booked" }
    }
  );

  await appointments.createIndex({
    patientId: 1,
    startAt: 1
  });

  await appointments.createIndex({
    doctorId: 1,
    startAt: 1,
    status: 1
  });

  console.log("Appointment indexes created successfully");
}

// Create an appointment with transaction-based booking protection
async function createAppointment({
  patientId,
  doctorId,
  startAt,
  reason = ""
}) {
  if (!ObjectId.isValid(patientId)) {
    throw new Error("Invalid patient ID");
  }

  if (!ObjectId.isValid(doctorId)) {
    throw new Error("Invalid doctor ID");
  }

  if (typeof startAt !== "string") {
    throw new Error("Appointment start time is required");
  }

  const startDate = new Date(startAt);

  if (Number.isNaN(startDate.getTime())) {
    throw new Error("Invalid appointment date");
  }

  if (startDate <= new Date()) {
    throw new Error("Appointment must be in the future");
  }

  if (typeof reason !== "string") {
    throw new Error("Reason must be a string");
  }

  const patient = await findUserById(patientId);

  if (!patient || patient.role !== "patient") {
    throw new Error("A valid patient account is required");
  }

  const doctor = await findDoctorById(doctorId);

  if (!doctor || !doctor.isAvailable) {
    throw new Error("Doctor is unavailable or does not exist");
  }

  const doctorObjectId = new ObjectId(doctorId);
  const patientObjectId = new ObjectId(patientId);

  const endDate = new Date(
    startDate.getTime() + APPOINTMENT_DURATION * 60 * 1000
  );

  const client = getClient();
  const session = client.startSession();

  const appointments = getDB().collection(COLLECTION);
  const doctors = getDB().collection("doctors");

  let appointmentId;

  try {
    await session.withTransaction(
      async () => {
        // Acquire a write lock on this doctor's document.
        // Concurrent bookings for the same doctor will conflict
        // and MongoDB will retry the transaction.
        const lockResult = await doctors.updateOne(
          {
            _id: doctorObjectId,
            isAvailable: true
          },
          {
            $inc: {
              bookingLockVersion: 1
            }
          },
          { session }
        );

        if (lockResult.matchedCount === 0) {
          throw new Error(
            "Doctor is unavailable or does not exist"
          );
        }

        // Check for overlapping appointments inside the transaction
        const overlappingAppointment = await appointments.findOne(
          {
            doctorId: doctorObjectId,
            status: "booked",
            startAt: { $lt: endDate },
            endAt: { $gt: startDate }
          },
          { session }
        );

        if (overlappingAppointment) {
          throw new Error(
            "This appointment overlaps with an existing booked appointment"
          );
        }

        const appointment = {
          patientId: patientObjectId,
          doctorId: doctorObjectId,
          startAt: startDate,
          endAt: endDate,
          durationMinutes: APPOINTMENT_DURATION,
          reason: reason.trim(),
          status: "booked",
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const result = await appointments.insertOne(
          appointment,
          { session }
        );

        appointmentId = result.insertedId;
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary"
      }
    );

    if (!appointmentId) {
      throw new Error("Appointment could not be created");
    }

    return await findAppointmentById(
      appointmentId.toString()
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("This appointment slot is already booked");
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

// Find appointment by ID
async function findAppointmentById(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return getDB()
    .collection(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
}

// Find patient appointments
async function getPatientAppointments(patientId) {
  return getDB()
    .collection(COLLECTION)
    .find({ patientId: new ObjectId(patientId) })
    .sort({ startAt: 1 })
    .toArray();
}

// Find doctor appointments
async function getDoctorAppointments(doctorId) {
  return getDB()
    .collection(COLLECTION)
    .find({ doctorId: new ObjectId(doctorId) })
    .sort({ startAt: 1 })
    .toArray();
}

// Cancel an appointment
async function cancelAppointment(id, userId, role) {
  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid appointment ID");
  }

  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const appointments = getDB().collection(COLLECTION);

  const appointment = await appointments.findOne({
    _id: new ObjectId(id)
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  const isPatient =
    role === "patient" &&
    appointment.patientId.toString() === userId;

  let isDoctor = false;

  if (role === "doctor") {
    const doctor = await findDoctorByUserId(userId);

    isDoctor = !!doctor &&
      appointment.doctorId.toString() === doctor._id.toString();
  }

  if (!isPatient && !isDoctor) {
    throw new Error(
      "You don't have permission to cancel this appointment"
    );
  }

  if (appointment.status !== "booked") {
    throw new Error("Only booked appointments can be cancelled");
  }

  const result = await appointments.updateOne(
    {
      _id: new ObjectId(id),
      status: "booked"
    },
    {
      $set: {
        status: "cancelled",
        updatedAt: new Date()
      }
    }
  );

  if (result.modifiedCount === 0) {
    throw new Error("Appointment could not be cancelled");
  }

  return await findAppointmentById(id);
}

// A doctor may add clinical data only for a patient with an appointment.
async function hasPatientDoctorRelationship(doctorId, patientId) {
  if (!ObjectId.isValid(doctorId) || !ObjectId.isValid(patientId)) {
    return false;
  }

  const appointment = await getDB()
    .collection(COLLECTION)
    .findOne(
      {
        doctorId: new ObjectId(doctorId),
        patientId: new ObjectId(patientId),
        status: { $ne: "cancelled" }
      },
      { projection: { _id: 1 } }
    );

  return Boolean(appointment);
}

// Export functions
module.exports = {
  createAppointmentIndexes,
  createAppointment,
  findAppointmentById,
  getPatientAppointments,
  getDoctorAppointments,
  cancelAppointment,
  hasPatientDoctorRelationship
};
