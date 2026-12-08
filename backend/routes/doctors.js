const express = require('express');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 }); // entries expire after 60 seconds
const CACHE_KEY = 'doctors:all';

// GET /api/v1/doctors (public, cached)
router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cached });
    }
    const doctors = await Doctor.find().lean();
    cache.set(CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/doctors/:id (doctor only) -> toggle isAvailable
router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(CACHE_KEY); // next GET will be a MISS and show fresh data
    res.json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
