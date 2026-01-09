const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    sheetUrl: {
        type: String,
        required: true,
    },
    messageTemplate: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['draft', 'running', 'completed', 'paused'],
        default: 'draft',
    },
    totalContacts: {
        type: Number,
        default: 0,
    },
    sentCount: {
        type: Number,
        default: 0,
    },
    failedCount: {
        type: Number,
        default: 0,
    },
    lastRun: {
        type: Date,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Campaign', campaignSchema);
