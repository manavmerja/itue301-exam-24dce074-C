// Run once: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 300, isAvailable: true },
    { name: 'Dr. Priya Patel', specialization: 'Pediatrics', consultationFee: 400, isAvailable: false },
  ]);

  // doctor login account (role set directly, register endpoint cannot create doctors)
  await User.deleteOne({ email: 'doctor@medislot.com' });
  await User.create({
    name: 'Dr. Login',
    email: 'doctor@medislot.com',
    password: await bcrypt.hash('doctor123', 10),
    phone: '9999999999',
    role: 'doctor',
  });

  console.log('Seeded 3 doctors + doctor@medislot.com / doctor123');
  process.exit(0);
})();
