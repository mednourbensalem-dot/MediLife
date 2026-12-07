
const {
  createAppointment,
  findAppointmentById,
  getPatientAppointments,
  getDoctorAppointments,
  cancelAppointment
} = require("../models/Appointment");

const {
  findDoctorByUserId,
  findDoctorById
} = require("../models/Doctor");

const {
  createNotification
} = require("../models/Notification");

// Create notifications without failing the appointment operation
async function sendNotifications(notifications) {
  const results = await Promise.allSettled(
    notifications.map(notification =>
      createNotification(notification)
    )
  );

  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Notification creation failed:", result.reason);
    }
  });
}

// Patient books an appointment
async function bookAppointment(req, res) {
  try {
    const { doctorId, startAt, reason } = req.body;

    const doctor = await findDoctorById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    const appointment = await createAppointment({
      patientId: req.user.id,
      doctorId,
      startAt,
      reason
    });

    await sendNotifications([
      {
        recipientId: req.user.id,
        type: "appointment_booked",
        title: "Appointment booked",
        message: "Your appointment has been booked successfully.",
        relatedAppointmentId: appointment._id.toString()
      },
      {
        recipientId: doctor.userId.toString(),
        type: "appointment_booked",
        title: "New appointment",
        message: "A patient has booked a new appointment with you.",
        relatedAppointmentId: appointment._id.toString()
      }
    ]);

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment
    });

  } catch (error) {
    const status = error.message.includes("already booked") ? 409 : 400;

    return res.status(status).json({
      message: error.message
    });
  }
}

// Patient views their appointments
async function getMyAppointments(req, res) {
  try {
    const appointments = await getPatientAppointments(req.user.id);

    return res.json({
      count: appointments.length,
      appointments
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
}

// Doctor views their appointments
async function getDoctorMyAppointments(req, res) {
  try {
    const doctor = await findDoctorByUserId(req.user.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found"
      });
    }

    const appointments = await getDoctorAppointments(
      doctor._id.toString()
    );

    return res.json({
      count: appointments.length,
      appointments
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
}

// Retrieve one appointment
async function getAppointment(req, res) {
  try {
    const appointment = await findAppointmentById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    let allowed = appointment.patientId.toString() === req.user.id;

    if (req.user.role === "doctor") {
      const doctor = await findDoctorByUserId(req.user.id);

      allowed = !!doctor &&
        appointment.doctorId.toString() === doctor._id.toString();
    }

    if (!allowed && req.user.role !== "admin") {
      return res.status(403).json({
        message: "You don't have permission to view this appointment"
      });
    }

    return res.json({ appointment });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve appointment"
    });
  }
}

// Cancel an appointment
async function cancelMyAppointment(req, res) {
  try {
    // Get appointment before cancellation for notification details
    const existingAppointment = await findAppointmentById(req.params.id);

    if (!existingAppointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    const doctor = await findDoctorById(
      existingAppointment.doctorId.toString()
    );

    const appointment = await cancelAppointment(
      req.params.id,
      req.user.id,
      req.user.role
    );

    // Notify both patient and doctor
    const notifications = [
      {
        recipientId: appointment.patientId.toString(),
        type: "appointment_cancelled",
        title: "Appointment cancelled",
        message: "Your appointment has been cancelled.",
        relatedAppointmentId: appointment._id.toString()
      }
    ];

    if (doctor) {
      notifications.push({
        recipientId: doctor.userId.toString(),
        type: "appointment_cancelled",
        title: "Appointment cancelled",
        message: "An appointment assigned to you has been cancelled.",
        relatedAppointmentId: appointment._id.toString()
      });
    }

    await sendNotifications(notifications);

    return res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment
    });

  } catch (error) {
    const statusCode =
      error.message.includes("not found") ? 404 :
      error.message.includes("permission") ? 403 :
      400;

    return res.status(statusCode).json({
      message: error.message
    });
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorMyAppointments,
  getAppointment,
  cancelMyAppointment
};
