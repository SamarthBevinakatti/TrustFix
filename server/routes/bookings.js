const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Notification = require('../models/Notification');
const { auth, requireRole } = require('../middleware/auth');

// Create booking (user)
router.post('/', auth, async (req, res) => {
  try {
    const { serviceId, address, datetime, price } = req.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(400).json({ message: 'Invalid service' });
    const booking = await Booking.create({ service: service._id, user: req.user._id, address, datetime, price });

    // Notify customer
    await Notification.create({
      user: req.user._id,
      type: 'booking',
      booking: booking._id,
      title: 'Booking requested',
      message: `Your booking for ${service.title} was created. A provider will accept it soon.`,
    });

    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get bookings for current user or all for worker
router.get('/', auth, async (req, res) => {
  if (req.user.role === 'worker') {
    const list = await Booking.find({ worker: req.user._id }).populate('service user worker');
    return res.json(list);
  }
  const list = await Booking.find({ user: req.user._id }).populate('service user worker');
  res.json(list);
});

// Worker marketplace: see unassigned pending bookings
router.get('/open/jobs', auth, requireRole('worker'), async (req, res) => {
  const list = await Booking.find({ worker: { $exists: false }, status: 'Pending' })
    .populate('service user worker')
    .sort({ createdAt: -1 });
  res.json(list);
});

// Worker accept job
router.post('/:id/accept', auth, requireRole('worker'), async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Not found' });
  if (booking.worker) return res.status(400).json({ message: 'Already assigned' });
  if (booking.status !== 'Pending') return res.status(400).json({ message: 'Only pending bookings can be accepted' });
  booking.worker = req.user._id;
  booking.status = 'In Progress';
  await booking.save();

  // Notify customer & worker
  const populated = await Booking.findById(booking._id).populate('service user worker');
  await Notification.create({
    user: populated.user._id,
    type: 'job',
    booking: populated._id,
    title: 'Provider assigned',
    message: `${populated.worker?.name || 'A provider'} accepted your booking for ${populated.service?.title || 'a service'}.`,
  });
  await Notification.create({
    user: req.user._id,
    type: 'job',
    booking: populated._id,
    title: 'Job accepted',
    message: `You accepted: ${populated.service?.title || 'service'} (${populated.user?.name || 'customer'}).`,
  });

  res.json(booking);
});

// Upload before/after images (simple base64 or url)
router.post('/:id/upload', auth, requireRole('worker'), async (req, res) => {
  const { beforeImage, afterImage } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Not found' });
  if (beforeImage) booking.beforeImage = beforeImage;
  if (afterImage) booking.afterImage = afterImage;
  await booking.save();
  res.json(booking);
});

// Submit for verification
router.post('/:id/verify', auth, requireRole('worker'), async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Not found' });
  // In real app call AI service. Here we flag and leave for ai route to compute
  booking.status = 'Completed';
  await booking.save();

  const populated = await Booking.findById(booking._id).populate('service user worker');
  await Notification.create({
    user: populated.user._id,
    type: 'verification',
    booking: populated._id,
    title: 'Job completed',
    message: `${populated.service?.title || 'Service'} marked completed. Verification result will be available shortly.`,
  });

  res.json(booking);
});

// Get booking details
router.get('/:id', auth, async (req, res) => {
  const b = await Booking.findById(req.params.id).populate('service user worker');
  if (!b) return res.status(404).json({ message: 'Not found' });
  res.json(b);
});

module.exports = router;
