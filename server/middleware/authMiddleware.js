const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const { users } = require('../utils/mockData');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const useMock = (typeof process.env.USE_MOCK !== 'undefined')
                ? process.env.USE_MOCK === 'true'
                : mongoose.connection.readyState !== 1;

            if (useMock) {
                // Mock Mode
                req.user = users.find(u => u._id === decoded.id);
                if (!req.user) throw new Error('User not found in mock DB');
            } else {
                // Real Mode
                req.user = await User.findById(decoded.id).select('-password');
                if (!req.user) throw new Error('User not found');
            }

            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token expired' });
            }
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({ message: 'Invalid token' });
            }
            console.error('protect middleware error:', error);
            res.status(401).json({ message: 'Not authorized' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, admin };
