const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' },
    recipient: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
    status: { type: String, enum: ['queued', 'processing', 'sent', 'failed', 'cancelled'], default: 'queued' },
    attempts: { type: Number, default: 0 },
    error: { type: String },
    scheduledAt: { type: Date },
    sentAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', MessageSchema);
