const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || "boutique_stitch_studio_secret_key_123", {
        expiresIn: '30d'
    });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
    console.log('Registration request received for:', req.body.email);
    try {
        const { name, email, password, phone, address } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            phone,
            address,
            role: 'user'
        });

        if (user) {
            res.status(201).json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    address: user.address,
                    role: user.role
                },
                token: generateToken(user._id)
            });
        }
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration', error: error.message });
    }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
    console.log('Login request received for:', req.body.email);
    try {
        const { email, password } = req.body;

        // Check for user
        const user = await User.findOne({ email }).select('+password');
        console.log('User found:', user ? 'Yes' : 'No');

        if (!user) {
            console.log('Login failed: User not found');
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        console.log('Password match:', isMatch ? 'Yes' : 'No');

        if (!isMatch) {
            console.log('Login failed: Password mismatch');
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        console.log('Login successful for:', email, 'Role:', user.role);
        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: user.role
            },
            token: generateToken(user._id)
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login', error: error.message });
    }
});

// @route   POST /api/auth/google-login | /api/auth/google_login
// @desc    Login/Register with Google (Firebase)
// @access  Public
const googleLoginHandler = async (req, res) => {
    console.log('Google login request received');
    try {
        const { googleId, email, name, photo } = req.body;

        if (!googleId || !email) {
            return res.status(400).json({ message: 'Invalid Google login data' });
        }

        // 1. Check if user already exists with this Google Id
        let user = await User.findOne({ googleId });

        // 2. If not found, check by email (to link account)
        if (!user) {
            user = await User.findOne({ email });
            if (user) {
                // Link Google Id to existing email-based account
                user.googleId = googleId;
                user.photo = photo || user.photo;
                await user.save();
            }
        }

        // 3. If still not found, create new user
        if (!user) {
            user = await User.create({
                name,
                email,
                googleId,
                photo: photo || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                role: 'user'
            });
        }

        console.log('Google login successful for:', email);
        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                photo: user.photo,
                phone: user.phone,
                address: user.address,
                role: user.role
            },
            token: generateToken(user._id)
        });
    } catch (error) {
        console.error('Google login error:', error);
        
        // Check if it's a connection timeout error
        if (error.message && error.message.includes('buffering timed out')) {
            return res.status(503).json({
                error: {
                    success: false,
                    code: 503,
                    message: 'Database connection timeout. Please try again.',
                    details: 'The server is temporarily unable to connect to the database.'
                }
            });
        }
        
        res.status(500).json({
            error: {
                success: false,
                code: 500,
                message: 'A server error occurred during Google login.',
                details: error.message
            }
        });
    }
};

router.post('/google-login', googleLoginHandler);
router.post('/google_login', googleLoginHandler);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                photo: user.photo,
                phone: user.phone,
                address: user.address,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        const user = await User.findById(req.user.id);

        if (user) {
            user.name = name || user.name;
            user.phone = phone || user.phone;
            user.address = address || user.address;

            const updatedUser = await user.save();

            res.json({
                success: true,
                user: {
                    id: updatedUser._id,
                    name: updatedUser.name,
                    email: updatedUser.email,
                    photo: updatedUser.photo,
                    phone: updatedUser.phone,
                    address: updatedUser.address,
                    role: updatedUser.role
                }
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/auth/users
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/users', protect, admin, async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
