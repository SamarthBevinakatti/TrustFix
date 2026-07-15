const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  address: String,
  datetime: Date,
  price: Number,
  status: { type: String, enum: ['Pending','In Progress','Completed'], default: 'Pending' },
  beforeImage: String,
  afterImage: String,
  cleanlinessScore: Number,
  aiVerified: { type: Boolean, default: false },
  reviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Review', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
