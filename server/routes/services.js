const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { DEFAULT_SERVICES } = require('../seed/services');

// Get all services
router.get('/', async (req, res) => {
  const services = await Service.find();
  res.json(services);
});

// Seed demo services
router.post('/seed', async (req, res) => {
  try {
  const data = DEFAULT_SERVICES;

    // Idempotent seed: upsert each service by unique slug (prevents duplicate key crashes)
    const ops = data.map((s) => ({
      updateOne: {
        filter: { slug: s.slug },
        update: { $set: s },
        upsert: true
      }
    }));

    await Service.bulkWrite(ops, { ordered: false });
    const services = await Service.find();
    res.json(services);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Get single service
router.get('/:slug', async (req, res) => {
  const s = await Service.findOne({ slug: req.params.slug });
  if (!s) return res.status(404).json({ message: 'Not found' });
  res.json(s);
});

module.exports = router;
