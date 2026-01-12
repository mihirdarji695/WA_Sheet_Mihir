const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(require('helmet')());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
    res.send('SheetWA Clone API is running');
});

const authRoutes = require('./routes/authRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const messageRoutes = require('./routes/messageRoutes');
const usageRoutes = require('./routes/usageRoutes');
const campaignRoutes = require('./routes/campaignRoutes');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/connection', connectionRoutes);
app.use('/api', messageRoutes);
app.use('/api', usageRoutes);
app.use('/api', usageRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/admin', require('./routes/adminRoutes'));


// Fail fast if critical secrets are missing
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
    console.error('FATAL: JWT_SECRET is missing or too weak. Provide a strong secret in server/.env');
    process.exit(1);
}

// Prevent mock mode in production
if (process.env.NODE_ENV === 'production' && process.env.USE_MOCK === 'true') {
    console.error('FATAL: USE_MOCK cannot be true in production. Disable mock mode.');
    process.exit(1);
}

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sheetwa_clone')
    .then(() => {
        console.log('MongoDB connected');
        // If connection succeeds, ensure mock mode is off unless explicitly set
        if (typeof process.env.USE_MOCK === 'undefined') {
            process.env.USE_MOCK = 'false';
        }
    })
    .catch(err => {
        console.log('---------------------------------------------------');
        console.log('MongoDB connection failed. Switching to MOCK MODE.');
        console.log('App will work, but data resets on restart.');
        console.log('---------------------------------------------------');
        // Enable mock mode only if not explicitly disabled
        if (process.env.USE_MOCK !== 'false') {
            process.env.USE_MOCK = 'true';
        }
    });

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
