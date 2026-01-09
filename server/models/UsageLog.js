const mongoose = require('mongoose');

const usageLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g., send_message, login, retry
    recipient: { type: String },
    messageId: { type: String },
    messageText: { type: String },
    status: { type: String, enum: ['queued', 'processing', 'sent', 'failed'], default: 'sent' },
    error: { type: String },
    campaign: { type: String },
    clientMeta: {
      extVersion: String,
      browser: String,
      os: String
    },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('UsageLog', usageLogSchema);
