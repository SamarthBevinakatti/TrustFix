// Complaint/Rework system removed.
// This file is kept as a stub to avoid require() crashes if referenced somewhere.
const express = require('express');
const router = express.Router();

router.all('*', (req, res) => {
  res.status(404).json({ message: 'Complaints feature removed' });
});

module.exports = router;
