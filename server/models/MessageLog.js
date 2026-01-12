const mongoose = require('mongoose');

const messageLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    recipient: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'sent', 'failed'],
        default: 'pending',
    },
    content: {
        type: String,
    },
    errorMessage: {
        type: String,
    },
    sentAt: {
        type: Date,
        default: Date.now,
    },
    campaignId: {
        type: String, // Optional: if part of a specific batch/campaign
    }
});

module.exports = mongoose.model('MessageLog', messageLogSchema);
