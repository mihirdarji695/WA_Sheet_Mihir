const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    sessionId: {
        type: String,
        required: true,
        unique: true,
    },
    status: {
        type: String,
        enum: ['disconnected', 'initializing', 'connected'],
        default: 'disconnected',
    },
    qrCode: {
        type: String, // Base64 or text content of QR
    },
    phoneNumber: {
        type: String,
    },
    lastActivity: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Connection', connectionSchema);
