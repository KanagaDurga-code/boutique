const express = require('express');
const Fabric = require('../models/Fabric');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/fabrics
// @desc    Get all fabrics
// @access  Public
router.get('/', async (req, res) => {
    try {
        const fabrics = await Fabric.find({ isActive: true }).sort({ createdAt: -1 });

        res.json({
            success: true,
            count: fabrics.length,
            fabrics
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/fabrics/:id
// @desc    Get single fabric
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const fabric = await Fabric.findById(req.params.id);

        if (!fabric) {
            return res.status(404).json({ message: 'Fabric not found' });
        }

        res.json({
            success: true,
            fabric
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/fabrics
// @desc    Create a fabric (admin only)
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
    try {
        const fabric = await Fabric.create(req.body);

        res.status(201).json({
            success: true,
            fabric
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/fabrics/:id
// @desc    Update a fabric (admin only)
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const fabric = await Fabric.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!fabric) {
            return res.status(404).json({ message: 'Fabric not found' });
        }

        res.json({
            success: true,
            fabric
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/fabrics/:id
// @desc    Delete a fabric (admin only)
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const fabric = await Fabric.findById(req.params.id);

        if (!fabric) {
            return res.status(404).json({ message: 'Fabric not found' });
        }

        fabric.isActive = false;
        await fabric.save();

        res.json({
            success: true,
            message: 'Fabric removed'
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/fabrics/:id/stock
// @desc    Update fabric stock (admin only)
// @access  Private/Admin
router.put('/:id/stock', protect, admin, async (req, res) => {
    try {
        const { stockInMeters } = req.body;

        const fabric = await Fabric.findById(req.params.id);

        if (!fabric) {
            return res.status(404).json({ message: 'Fabric not found' });
        }

        fabric.stockInMeters = stockInMeters;
        await fabric.save();

        res.json({
            success: true,
            fabric
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
