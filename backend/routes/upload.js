const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { protect } = require('../middleware/auth');
const router = express.Router();

// Cloudinary config
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Multer storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

// @route   POST /api/upload/uniform-image
// @desc    Upload uniform reference image
// @access  Private
router.post('/uniform-image', protect, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Upload to Cloudinary if keys are present, otherwise simulate
        if (process.env.CLOUDINARY_API_KEY) {
            // Convert buffer to base64
            const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
            const uploadResponse = await cloudinary.uploader.upload(fileStr, {
                folder: 'uniform_samples',
            });

            return res.json({
                success: true,
                imageUrl: uploadResponse.secure_url,
                publicId: uploadResponse.public_id
            });
        } else {
            console.warn('⚠️ Cloudinary not configured. Simulating image upload.');
            // Simulate delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Return a placeholder or mock URL
            return res.json({
                success: true,
                imageUrl: 'https://via.placeholder.com/400x400.png?text=Uniform+Reference+Sample',
                message: 'Simulation mode: Real upload requires Cloudinary config'
            });
        }
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Image upload failed', error: error.message });
    }
});

module.exports = router;
