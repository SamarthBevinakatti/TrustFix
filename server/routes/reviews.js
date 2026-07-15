const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { auth, requireRole } = require('../middleware/auth');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const User = require('../models/User');

const ALLOWED_TAGS = ['On Time', 'Professional', 'Clean Work'];

function normalizeTags(tags) {
  const list = Array.isArray(tags) ? tags : [];
  const cleaned = list
    .map(t => String(t || '').trim())
    .filter(Boolean)
    .filter(t => ALLOWED_TAGS.includes(t));
  // de-dup
  return [...new Set(cleaned)].slice(0, 8);
}

async function recomputeWorkerRating(workerId) {
  if (!workerId) return;
  // Average rating from all reviews for this worker
  const agg = await Review.aggregate([
    { $match: { worker: new mongoose.Types.ObjectId(workerId) } },
    { $group: { _id: '$worker', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const stats = agg?.[0];
  if (!stats) return;
  const worker = await User.findById(workerId);
  if (!worker) return;
  worker.rating = Math.round((stats.avg || 5) * 10) / 10; // keep 1 decimal for display
  await worker.save();
}

// Get review for a booking
router.get('/:bookingId', auth, async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  const booking = await Booking.findById(req.params.bookingId);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  // Only members of the booking can view
  const isMember = String(booking.user) === String(req.user._id) || String(booking.worker) === String(req.user._id);
  if (!isMember) return res.status(403).json({ message: 'Forbidden' });

  if (!booking.reviewId) return res.json(null);
  const review = await Review.findById(booking.reviewId);
  res.json(review || null);
});

// Create review (customer only)
router.post('/:bookingId', auth, requireRole('user'), async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  const booking = await Booking.findById(req.params.bookingId);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (String(booking.user) !== String(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
  if (!booking.worker) return res.status(400).json({ message: 'No provider assigned for this booking' });
  if (booking.status !== 'Completed') return res.status(400).json({ message: 'You can review only after completion' });
  if (booking.reviewId) return res.status(400).json({ message: 'Review already submitted' });

  const rating = Number(req.body?.rating);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }

  const comment = typeof req.body?.comment === 'string' ? req.body.comment.slice(0, 2000) : '';
  const tags = normalizeTags(req.body?.tags);
  const photo = typeof req.body?.photo === 'string' ? req.body.photo : '';

  const review = await Review.create({
    booking: booking._id,
    user: booking.user,
    worker: booking.worker,
    rating,
    comment,
    tags,
    photo,
  });

  booking.reviewId = review._id;
  await booking.save();

  await recomputeWorkerRating(booking.worker);

  res.json(review);
});

module.exports = router;
