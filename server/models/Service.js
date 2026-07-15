const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  priceMin: Number,
  priceMax: Number,
  icon: String
}, { timestamps: true });

module.exports = mongoose.model('Service', ServiceSchema);
