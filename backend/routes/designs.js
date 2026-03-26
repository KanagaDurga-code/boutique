const express = require('express');
const Design = require('../models/Design');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/designs
// @desc    Get all designs
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category } = req.query;
        const query = { isActive: true };

        if (category) {
            query.category = category;
        }

        const designs = await Design.find(query).sort({ createdAt: -1 });

        res.json({
            success: true,
            count: designs.length,
            designs
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/designs/:id
// @desc    Get single design
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const design = await Design.findById(req.params.id);

        if (!design) {
            return res.status(404).json({ message: 'Design not found' });
        }

        res.json({
            success: true,
            design
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/designs
// @desc    Create a design (admin only)
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
    try {
        const design = await Design.create(req.body);

        res.status(201).json({
            success: true,
            design
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/designs/:id
// @desc    Update a design (admin only)
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const design = await Design.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!design) {
            return res.status(404).json({ message: 'Design not found' });
        }

        res.json({
            success: true,
            design
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/designs/:id
// @desc    Delete a design (admin only)
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const design = await Design.findById(req.params.id);

        if (!design) {
            return res.status(404).json({ message: 'Design not found' });
        }

        design.isActive = false;
        await design.save();

        res.json({
            success: true,
            message: 'Design removed'
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/designs/categories/list
// @desc    Get all unique categories
// @access  Public
router.get('/categories/list', async (req, res) => {
    try {
        const categories = await Design.distinct('category', { isActive: true });

        res.json({
            success: true,
            categories
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
