const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
    res.send('SheetWA Clone API is running');
});

const authRoutes = require('./routes/authRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const connectionRoutes = require('./routes/connectionRoutes');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/connection', connectionRoutes);

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sheetwa_clone')
    .then(() => console.log('MongoDB connected'))
    .catch(err => {
        console.log('---------------------------------------------------');
        console.log('MongoDB connection failed. Switching to MOCK MODE.');
        console.log('App will work, but data resets on restart.');
        console.log('---------------------------------------------------');
    });

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
