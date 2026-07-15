const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

router.post('/register', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message:
          'Database not connected. Start MongoDB and set MONGO_URI in server/.env, then restart the server. ' +
          'If you rely on in-memory MongoDB, your network may be blocking mongodb-memory-server from downloading binaries.'
      });
    }
    const { name, email, phone, password, role } = req.body;
    const safeName = String(name || '').trim();
    const safeEmail = String(email || '').trim().toLowerCase();
    const safePhone = phone ? String(phone).trim() : '';
    const safePassword = String(password || '');

    if (!safeName || !safeEmail || !safePassword) return res.status(400).json({ message: 'Missing fields' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) return res.status(400).json({ message: 'Invalid email' });

  // Public signup is only allowed for customer and provider roles.
  const allowedRoles = ['user', 'worker'];
  const safeRole = allowedRoles.includes(role) ? role : 'user';
    const existing = await User.findOne({ email: safeEmail });
    if (existing) return res.status(400).json({ message: 'Email exists' });
    const hash = await bcrypt.hash(safePassword, 10);
    const user = await User.create({ name: safeName, email: safeEmail, phone: safePhone, password: hash, role: safeRole });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected. Set MONGO_URI and restart server.' });
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
