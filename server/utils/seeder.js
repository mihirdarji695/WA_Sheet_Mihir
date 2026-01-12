const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config({ path: '../.env' }); // Load env vars

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sheetwa_clone')
    .then(async () => {
        console.log('MongoDB connected for Seeder');

        const adminExists = await User.findOne({ role: 'admin' });

        if (adminExists) {
            console.log('Admin already exists.');
            process.exit();
        }

        const adminUser = new User({
            name: 'Super Admin',
            email: 'admin@sheetwa.com',
            password: 'adminpassword123', // In production, change this immediately!
            role: 'admin',
            isActive: true
        });

        await adminUser.save();
        console.log('Super Admin Created: admin@sheetwa.com / adminpassword123');
        process.exit();
    })
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });
