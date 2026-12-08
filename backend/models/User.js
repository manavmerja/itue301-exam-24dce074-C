const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'] },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
    },
    // select:false => password hash is never returned unless asked explicitly
    password: { type: String, required: [true, 'Password is required'], select: false },
    phone: { type: String, match: [/^\d{10}$/, 'Phone must be 10 digits'] },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
