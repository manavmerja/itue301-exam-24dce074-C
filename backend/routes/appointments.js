const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

// Order of statuses; a doctor can only move one step forward
const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// POST /api/v1/appointments (patient)
router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
    }

    // store the date at midnight UTC so the same day always compares equal
    const day = new Date(date);
    day.setUTCHours(0, 0, 0, 0);

    const clash = await Appointment.findOne({ doctorId, date: day, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This slot is already booked for the doctor' });
    }

    // fee is calculated on the server; any fee sent by the client is ignored
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = 'MS' + Date.now() + Math.floor(100 + Math.random() * 900);

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: day,
      timeSlot,
      visitType,
      fee,
    });

    // fire-and-forget: the listener runs in background, we reply immediately
    appointmentEvents.emit('appointment-booked', {
      appointmentNo,
      doctorName: doctor.name,
      date: day.toISOString().slice(0, 10),
      timeSlot,
    });

    res.status(201).json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/appointments/my (patient)
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');
    res.json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel (owner only)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (String(appointment.patientId) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/appointments/:id/status (doctor) -> next status only
router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const current = FLOW.indexOf(appointment.status);
    const requested = FLOW.indexOf(req.body.status);
    if (current === -1 || requested !== current + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid move. From "${appointment.status}" the next allowed status is "${FLOW[current + 1] || 'none'}"`,
      });
    }
    appointment.status = req.body.status;
    await appointment.save();
    res.json({ success: true, appointment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
