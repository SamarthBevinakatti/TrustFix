const mongoose = require('mongoose');

const ChatMessageSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    type: { type: String, enum: ['text', 'image', 'location', 'instruction'], default: 'text', index: true },

    text: { type: String, default: '' },
    image: { type: String, default: '' }, // base64 data URL (demo)
    location: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      label: { type: String, default: '' },
    },

    readAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

ChatMessageSchema.index({ booking: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', ChatMessageSchema);
