const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const { users } = require('../utils/mockData');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const Joi = require('joi');

const generateToken = (id) => {
    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn,
    });
};

const useMockMode = () => {
    // Respect explicit env first; fallback to connection state only if undefined
    if (typeof process.env.USE_MOCK !== 'undefined') {
        return process.env.USE_MOCK === 'true';
    }
    return mongoose.connection.readyState !== 1;
};

const registerSchema = Joi.object({
    name: Joi.string().min(2).max(64).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
});

exports.registerUser = async (req, res) => {
    // Validate input
    const { error, value } = registerSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({ message: 'Validation failed', details: error.details.map(d => d.message) });
    }

    const name = value.name;
    const email = value.email.toLowerCase().trim();
    const password = value.password;

    // Mock Mode (explicit or fallback)
    if (useMockMode()) {
        const userExists = users.find(u => u.email === email);
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        const user = { _id: uuidv4(), name, email, password: hashed };
        users.push(user);
        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        });
    }

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('registerUser error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.loginUser = async (req, res) => {
    // Validate input
    const { error, value } = loginSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({ message: 'Validation failed', details: error.details.map(d => d.message) });
    }

    const email = value.email.toLowerCase().trim();
    const password = value.password;

    // Mock Mode (explicit or fallback)
    if (useMockMode()) {
        const user = users.find(u => u.email === email);
        if (user && (await bcrypt.compare(password, user.password))) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            });
        }
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error('loginUser error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
