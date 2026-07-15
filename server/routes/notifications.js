const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');

// List notifications for current user
router.get('/', auth, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '20', 10) || 20, 50);
  const list = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('booking');
  res.json(list);
});

// Mark notification as read
router.post('/:id/read', auth, async (req, res) => {
  const n = await Notification.findOne({ _id: req.params.id, user: req.user._id });
  if (!n) return res.status(404).json({ message: 'Not found' });
  if (!n.readAt) n.readAt = new Date();
  await n.save();
  res.json(n);
});

// Mark all as read
router.post('/read/all', auth, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ ok: true });
});

module.exports = router;
