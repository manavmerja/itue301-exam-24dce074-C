const mongoose = require('mongoose');
const { SLOTS } = require('../models/Appointment');

// Runs before any DB call; returns 400 on bad input
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Invalid doctorId' });
  }

  const d = new Date(date);
  if (!date || isNaN(d.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid date' });
  }

  // compare at UTC midnight so "today" is still allowed
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const dMidnight = new Date(d);
  dMidnight.setUTCHours(0, 0, 0, 0);
  if (dMidnight < today) {
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
  }

  if (!SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid time slot' });
  }

  if (visitType && !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visit type' });
  }

  next();
};
