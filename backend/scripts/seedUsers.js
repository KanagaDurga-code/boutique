require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for resetting passwords...');

        // Reset admin
        let admin = await User.findOne({ email: 'admin@riniyafashions.com' });
        if (admin) {
            admin.password = 'admin123';
            await admin.save();
            console.log('Admin password reset to admin123');
        } else {
            await User.create({
                name: 'Admin User',
                email: 'admin@riniyafashions.com',
                password: 'admin123',
                role: 'admin'
            });
            console.log('Admin user created');
        }

        // Reset test user
        let user = await User.findOne({ email: 'user@example.com' });
        if (user) {
            user.password = 'user123';
            await user.save();
            console.log('Test user password reset to user123');
        } else {
            await User.create({
                name: 'Test User',
                email: 'user@example.com',
                password: 'user123',
                role: 'user'
            });
            console.log('Test user created');
        }

        console.log('Reset completed!');
        process.exit();
    } catch (error) {
        console.error('Reset error:', error);
        process.exit(1);
    }
};

seedUsers();
