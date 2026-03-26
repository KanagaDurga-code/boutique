const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { protect, admin } = require('../middleware/auth');
const { sendOrderPlacedEmail, sendOrderDeliveredEmail } = require('../utils/emailService');
const User = require('../models/User');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const orderData = {
            ...req.body,
            userId: req.user._id,
            customerName: req.user.name,
            customerPhone: req.user.phone,
            customerAddress: req.user.address
        };

        const order = await Order.create(orderData);

        res.status(201).json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Server error creating order', error: error.message });
    }
});

// @route   GET /api/orders
// @desc    Get all orders for current user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/orders/all
// @desc    Get all orders (admin only)
// @access  Private/Admin
router.get('/all', protect, admin, async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const query = (status && status !== 'All') ? { status: status.toLowerCase() } : {};

        const orders = await Order.find(query)
            .populate('userId', 'name email phone')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Order.countDocuments(query);

        res.json({
            success: true,
            count: orders.length,
            total,
            pages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            orders
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   POST /api/orders/checkout
// @desc    Convert cart to orders
// @access  Private
router.post('/checkout', protect, async (req, res) => {
    try {
        const { address, phone, paymentMethod } = req.body;
        // Use _id to be more consistent with MongoDB expectations
        const cart = await Cart.findOne({ userId: req.user._id });

        console.log(`[Checkout DEBUG] User ID: ${req.user._id}, Cart Found: ${!!cart}, Items Count: ${cart ? cart.items.length : 'N/A'}`);

        if (!cart) {
            console.warn(`[Checkout WARN] No cart found for user: ${req.user._id}`);
            return res.status(400).json({ message: 'No cart found for this user' });
        }

        if (cart.items.length === 0) {
            console.warn(`[Checkout WARN] Cart is empty for user: ${req.user._id}`);
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const createdOrders = [];

        // Create an order for each cart item
        for (const item of cart.items) {
            const isUniform = item.type === 'uniform';

            const orderData = {
                userId: req.user._id,
                orderType: item.type,
                fabricId: item.fabricId,
                fabricName: item.fabricName,
                designId: item.designId,
                designName: item.designName,
                fabricMeters: item.fabricMeters,
                shirtMeters: item.uniformDetails?.shirtMeters,
                bottomMeters: item.uniformDetails?.bottomMeters,
                stitchingCost: item.type === 'custom' ? item.price : undefined,

                // Uniform specific
                schoolName: isUniform ? item.uniformDetails?.schoolName : undefined,
                studentName: isUniform ? item.uniformDetails?.studentName : undefined,
                class: isUniform ? item.uniformDetails?.class : undefined,
                gender: isUniform ? (item.uniformDetails?.gender || 'girl') : undefined,
                uniformType: isUniform ? (
                    item.uniformDetails?.uniformType?.toLowerCase().includes('shirt') ? 'shirt' :
                        item.uniformDetails?.uniformType?.toLowerCase().includes('pant') ? 'pant' :
                            item.uniformDetails?.uniformType?.toLowerCase().includes('skirt') ? 'skirt' :
                                item.uniformDetails?.uniformType?.toLowerCase().includes('boy') ? 'boy_set' :
                                    item.uniformDetails?.uniformType?.toLowerCase().includes('girl') ? 'girl_set' : 'full_set'
                ) : null,
                size: isUniform ? (item.uniformDetails?.size || 'M') : null,
                uniformImage: isUniform ? item.uniformDetails?.uniformImage : undefined,
                quantity: isUniform ? (item.uniformDetails?.quantity || 1) : 1,
                pricePerUnit: isUniform ? (item.price / (item.uniformDetails?.quantity || 1)) : item.price,

                // Common
                measurements: item.measurements || item.uniformDetails?.measurements,
                totalPrice: item.price,
                status: 'placed',
                customerName: req.user.name,
                customerPhone: phone || req.user.phone,
                customerAddress: address || req.user.address,
                paymentMethod: paymentMethod
            };

            const order = new Order(orderData);
            await order.save();
            createdOrders.push(order);
        }

        // Send Emails for each order
        for (const order of createdOrders) {
            await sendOrderPlacedEmail(order, req.user);
        }

        // Clear cart
        cart.items = [];
        await cart.save();

        res.status(201).json({
            success: true,
            message: `${createdOrders.length} orders placed successfully`,
            orders: createdOrders
        });
    } catch (error) {
        console.error('Checkout error stack:', error.stack);
        console.error('Checkout error details:', JSON.stringify(error, null, 2));
        res.status(500).json({
            success: false,
            message: 'Server error during checkout',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// @route   DELETE /api/orders/:id
// @desc    Cancel/Delete an order
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check ownership or admin
        if (order.userId.toString() !== req.user._id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Only allow cancellation if status is 'placed'
        if (order.status !== 'placed' && req.user.role !== 'admin') {
            return res.status(400).json({ message: 'Cannot cancel order that is already in progress' });
        }

        order.status = 'cancelled';
        await order.save();

        res.json({
            success: true,
            message: 'Order cancelled successfully'
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/orders/stats/summary
// @desc    Get order statistics (admin only)
// @access  Private/Admin
router.get('/stats/summary', protect, admin, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalOrders = await Order.countDocuments();
        const todayOrders = await Order.countDocuments({ createdAt: { $gte: today } });
        const placedOrders = await Order.countDocuments({ status: 'placed' });
        const stitchingOrders = await Order.countDocuments({ status: 'stitching' });
        const readyOrders = await Order.countDocuments({ status: 'ready' });
        const deliveredOrders = await Order.countDocuments({ status: 'delivered' });

        const revenueResult = await Order.aggregate([
            { $match: { status: { $ne: 'cancelled' }, createdAt: { $ne: null } } },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } }
        ]);

        res.json({
            success: true,
            stats: {
                totalOrders,
                todayOrders,
                placedOrders,
                stitchingOrders,
                readyOrders,
                deliveredOrders,
                totalRevenue: revenueResult[0]?.total || 0
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/orders/feedback/public
// @desc    Get all feedback (public)
// @access  Public
router.get('/feedback/public', async (req, res) => {
    try {
        const feedbacks = await Order.find({ feedback: { $exists: true, $ne: "" } })
            .select('feedback rating customerName createdAt')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            success: true,
            feedbacks
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        let order;
        if (mongoose.Types.ObjectId.isValid(req.params.id)) {
            order = await Order.findById(req.params.id).populate('userId', 'name email phone');
        }

        if (!order) {
            order = await Order.findOne({ orderId: req.params.id }).populate('userId', 'name email phone');
        }

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check if user owns the order or is admin
        if (order.userId._id.toString() !== req.user._id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        res.json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (admin only)
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req, res) => {
    try {
        const { status } = req.body;

        let order;
        if (mongoose.Types.ObjectId.isValid(req.params.id)) {
            order = await Order.findById(req.params.id);
        }

        if (!order) {
            order = await Order.findOne({ orderId: req.params.id });
        }

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (status === 'delivered' && order.status !== 'delivered') {
            const user = await User.findById(order.userId);
            if (user) {
                await sendOrderDeliveredEmail(order, user);
            }
        }

        order.status = status;
        await order.save();

        res.json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/orders/:id/feedback
// @desc    Submit feedback and rating for an order
// @access  Private
router.put('/:id/feedback', protect, async (req, res) => {
    try {
        const { feedback, rating } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.userId.toString() !== req.user._id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (order.status !== 'delivered') {
            return res.status(400).json({ message: 'Can only give feedback for delivered orders' });
        }

        order.feedback = feedback;
        order.rating = rating;
        await order.save();

        res.json({
            success: true,
            message: 'Feedback submitted successfully',
            order
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
