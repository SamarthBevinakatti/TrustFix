const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'worker', 'admin'], default: 'user' },

  // Provider approval flow (for worker accounts)
  providerApproved: { type: Boolean, default: false, index: true },
  providerApprovedAt: { type: Date, default: null },
  providerApprovedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  rating: { type: Number, default: 5 },
  completedJobs: { type: Number, default: 0 },
  verifiedJobs: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
