const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Service = require('../models/Service');

// --- AI-based service recommendation (mock) ---
// Input: { imageBase64?: string, text?: string }
// Output: { suggestion: { slug, title }, confidence, hints[] }
// Note: This is a lightweight heuristic for hackathon/demo purposes.
router.post('/recommend', async (req, res) => {
  try {
    const { imageBase64, text } = req.body || {};

    // Heuristic based on optional text. Real version would use a Vision model.
    const t = String(text || '').toLowerCase();

    let slug = 'cleaning';
    let confidence = 0.55;
    const hints = [];

    if (/(leak|drip|pipe|tap|water|seep|clog|drain|toilet|flush)/i.test(t)) {
      slug = 'plumbing';
      confidence = 0.86;
      hints.push('Detected water/pipe/leak keywords');
    } else if (/(spark|shock|short|fuse|wire|wiring|socket|switch|electric|burn|breaker|mcb)/i.test(t)) {
      slug = 'electrical';
      confidence = 0.86;
      hints.push('Detected wiring/electrical safety keywords');
    } else if (/(stain|dirty|dust|mold|mould|smell|odor|odour|sanitize|sanitise|clean)/i.test(t)) {
      slug = 'cleaning';
      confidence = 0.8;
      hints.push('Detected cleaning/sanitation keywords');
    }

    // If an image is provided but no text, keep a neutral suggestion.
    if (imageBase64 && !text) {
      hints.push('Image received (mock classifier)');
    }

    const svc = await Service.findOne({ slug });
    const suggestion = svc ? { slug: svc.slug, title: svc.title } : { slug, title: slug };

    res.json({ suggestion, confidence, hints });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Compute mock cleanliness score and update booking & worker
router.post('/verify/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    // Simple mock: if both images provided, higher score
    let score = Math.floor(Math.random() * 30) + 60; // base 60-89
    if (booking.beforeImage && booking.afterImage) {
      // small boost
      score = Math.min(100, score + Math.floor(Math.random() * 20));
    }
    booking.cleanlinessScore = score;
    booking.aiVerified = true;
    await booking.save();

    // update worker stats
    if (booking.worker) {
      const worker = await User.findById(booking.worker);
      if (worker) {
        worker.completedJobs = (worker.completedJobs || 0) + 1;
        if (booking.aiVerified) worker.verifiedJobs = (worker.verifiedJobs || 0) + 1;
        // recompute rating/trust as simple function
        worker.rating = Math.min(5, Math.max(3, 5 * (0.5 + (worker.verifiedJobs || 0) / ((worker.completedJobs||1) * 2))));
        await worker.save();
      }
    }

    // Notify customer + worker that verification is ready
    const populated = await Booking.findById(booking._id).populate('service user worker');
    const serviceTitle = populated.service?.title || 'service';
    if (populated.user?._id) {
      await Notification.create({
        user: populated.user._id,
        type: 'verification',
        booking: populated._id,
        title: 'AI verification ready',
        message: `Your ${serviceTitle} verification score is ${score}. Open the result to view details.`,
      });
    }
    if (populated.worker?._id) {
      await Notification.create({
        user: populated.worker._id,
        type: 'verification',
        booking: populated._id,
        title: 'AI verification completed',
        message: `${serviceTitle} scored ${score}.`,
      });
    }

    res.json({ score, booking });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get result
router.get('/result/:id', async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('service user worker');
  if (!booking) return res.status(404).json({ message: 'Not found' });
  res.json({ cleanlinessScore: booking.cleanlinessScore || 0, booking });
});

module.exports = router;
