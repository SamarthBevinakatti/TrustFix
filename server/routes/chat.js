const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { auth } = require('../middleware/auth');
const Booking = require('../models/Booking');
const ChatMessage = require('../models/ChatMessage');

async function ensureMember(req, res, next) {
  const bookingId = req.params.bookingId;
  if (!mongoose.isValidObjectId(bookingId)) return res.status(400).json({ message: 'Invalid booking id' });
  const booking = await Booking.findById(bookingId).populate('user worker');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  const isCustomer = String(booking.user?._id) === String(req.user._id);
  const isWorker = booking.worker && String(booking.worker?._id) === String(req.user._id);
  if (!isCustomer && !isWorker) return res.status(403).json({ message: 'Forbidden' });

  req.booking = booking;
  next();
}

// List messages for a booking
router.get('/:bookingId', auth, ensureMember, async (req, res) => {
  const list = await ChatMessage.find({ booking: req.booking._id })
    .sort({ createdAt: 1 })
    .limit(500);
  res.json(list);
});

// Send a message for a booking
router.post('/:bookingId', auth, ensureMember, async (req, res) => {
  const { type, text, image, location } = req.body || {};

  const allowedTypes = ['text', 'image', 'location', 'instruction'];
  const safeType = allowedTypes.includes(type) ? type : 'text';

  const booking = req.booking;
  const receiver = String(booking.user._id) === String(req.user._id) ? booking.worker : booking.user;
  if (!receiver) return res.status(400).json({ message: 'No provider assigned yet for this booking' });

  const msg = await ChatMessage.create({
    booking: booking._id,
    sender: req.user._id,
    receiver: receiver._id,
    type: safeType,
    text: typeof text === 'string' ? text.slice(0, 2000) : '',
    image: typeof image === 'string' ? image : '',
    location: location && typeof location === 'object' ? {
      lat: typeof location.lat === 'number' ? location.lat : null,
      lng: typeof location.lng === 'number' ? location.lng : null,
      label: typeof location.label === 'string' ? location.label.slice(0, 140) : '',
    } : undefined,
  });

  res.json(msg);
});

module.exports = router;
