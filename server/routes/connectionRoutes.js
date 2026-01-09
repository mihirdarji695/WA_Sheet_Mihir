const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Connection = require('../models/Connection');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');
const { connections } = require('../utils/mockData');

router.get('/', protect, async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        let connection = connections.find(c => c.user === req.user._id);
        if (!connection) {
            connection = {
                user: req.user._id,
                sessionId: uuidv4(),
                status: 'disconnected',
                phoneNumber: null
            };
            connections.push(connection);
        }
        return res.json(connection);
    }

    try {
        let connection = await Connection.findOne({ user: req.user._id });

        if (!connection) {
            connection = await Connection.create({
                user: req.user._id,
                sessionId: uuidv4()
            });
        }

        res.json(connection);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/scan', protect, async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        let connection = connections.find(c => c.user === req.user._id);
        if (!connection) return res.status(404).json({ message: 'Session not found' });

        connection.status = 'connected';
        connection.phoneNumber = '919876543210';
        return res.json({ message: 'Device connected', connection });
    }

    try {
        let connection = await Connection.findOne({ user: req.user._id });
        if (!connection) return res.status(404).json({ message: 'Session not found' });

        connection.status = 'connected';
        connection.phoneNumber = '919876543210';
        connection.qrCode = null;
        await connection.save();

        res.json({ message: 'Device connected successfully', connection });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/disconnect', protect, async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        let connection = connections.find(c => c.user === req.user._id);
        if (connection) {
            connection.status = 'disconnected';
            connection.phoneNumber = null;
        }
        return res.json({ message: 'Disconnected' });
    }

    try {
        const connection = await Connection.findOne({ user: req.user._id });
        if (connection) {
            connection.status = 'disconnected';
            connection.phoneNumber = null;
            await connection.save();
        }
        res.json({ message: 'Disconnected' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
