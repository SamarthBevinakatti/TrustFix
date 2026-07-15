const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const { auth, requireRole } = require('../middleware/auth');

// All admin routes require admin role
router.use(auth, requireRole('admin'));

// List users/providers
router.get('/users', async (req, res) => {
  const role = req.query.role;
  const q = role ? { role } : {};
  const list = await User.find(q).select('-password').sort({ createdAt: -1 }).limit(200);
  res.json(list);
});

// Approve / unapprove a provider
router.post('/providers/:id/approve', async (req, res) => {
  const { approved } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  if (user.role !== 'worker') return res.status(400).json({ message: 'Target user is not a provider' });

  user.providerApproved = approved === false ? false : true;
  user.providerApprovedAt = user.providerApproved ? new Date() : null;
  user.providerApprovedBy = user.providerApproved ? req.user._id : null;
  await user.save();

  await Notification.create({
    user: user._id,
    type: 'system',
    title: user.providerApproved ? 'Provider approved' : 'Provider approval removed',
    message: user.providerApproved
      ? 'Your provider account is approved. You can now accept jobs.'
      : 'Your provider approval was removed. Contact support.',
  });

  res.json({ ok: true, user: await User.findById(user._id).select('-password') });
});

// Basic analytics for hackathon demo
router.get('/analytics', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  const [
    totalUsers,
    totalProviders,
    approvedProviders,
    totalBookings,
    completedBookings,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'worker' }),
    User.countDocuments({ role: 'worker', providerApproved: true }),
    Booking.countDocuments({}),
    Booking.countDocuments({ status: 'Completed' }),
  ]);

  res.json({
    totalUsers,
    totalProviders,
    approvedProviders,
    totalBookings,
    completedBookings,
  });
});

module.exports = router;
