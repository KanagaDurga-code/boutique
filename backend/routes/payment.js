const express = require('express');
const Payment = require('../models/Payment');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   POST /api/payment/create
// @desc    Create a new payment record
// @access  Private
router.post('/create', protect, async (req, res) => {
    try {
        const { orderId, amount, paymentMethod, paymentDetails } = req.body;

        if (!orderId || !amount || !paymentMethod) {
            return res.status(400).json({ message: 'Missing payment data' });
        }

        // Simulate a real payment processing (like Stripe charge)
        // In simulation, we'll auto-complete Card and UPI, COD will be pending.
        let status = 'completed';
        let transactionId = 'TXN-' + Date.now().toString().slice(-10);

        if (paymentMethod === 'cod') {
            status = 'pending';
            transactionId = undefined;
        }

        const payment = await Payment.create({
            userId: req.user.id,
            orderId,
            amount,
            paymentMethod,
            paymentStatus: status,
            transactionId,
            paymentDetails
        });

        res.status(201).json({
            success: true,
            message: `Payment ${status} via ${paymentMethod}`,
            paymentId: payment._id,
            transactionId: payment.transactionId
        });
    } catch (error) {
        console.error('Payment error:', error);
        res.status(500).json({ message: 'Payment processing failed', error: error.message });
    }
});

// @route   POST /api/payment/create-intent
// @desc    Create Stripe Payment Intent
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
    try {
        const { amount } = req.body;

        const stripeKey = process.env.STRIPE_SECRET_KEY;

        // If no Stripe key is provided in development, return a mock secret
        if (!stripeKey || stripeKey === 'sk_test_mock_key_for_development') {
            console.log('Using mock Stripe client secret for development');
            return res.json({
                success: true,
                clientSecret: 'pi_mock_secret_' + Math.random().toString(36).substring(7)
            });
        }

        // Initialize Stripe
        const stripe = require('stripe')(stripeKey);

        // Create a PaymentIntent with the order amount and currency
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Stripe expects amount in smallest currency unit (paise/cents)
            currency: 'inr',
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.json({
            success: true,
            clientSecret: paymentIntent.client_secret
        });
    } catch (error) {
        console.error('Stripe intent error:', error);
        res.status(500).json({ success: false, message: 'Failed to create payment intent', error: error.message });
    }
});

// @route   POST /api/payment/create-checkout-session
// @desc    Create Stripe Checkout Session (Hosted Page)
// @access  Private
router.post('/create-checkout-session', protect, async (req, res) => {
    try {
        const { amount, orderId, items } = req.body;
        const stripeKey = process.env.STRIPE_SECRET_KEY;

        if (!stripeKey || stripeKey === 'paste_your_stripe_secret_key_here') {
            return res.status(400).json({ success: false, message: 'Please provide a valid Stripe Secret Key in .env' });
        }

        const stripe = require('stripe')(stripeKey);

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: items.map(item => ({
                price_data: {
                    currency: 'inr',
                    product_data: {
                        name: item.name || 'Boutique Item',
                    },
                    unit_amount: Math.round(item.price * 100),
                },
                quantity: item.quantity || 1,
            })),
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL}/payment-success?status=success&orderId=${orderId}`,
            cancel_url: `${process.env.FRONTEND_URL}/checkout?status=cancel`,
            client_reference_id: orderId,
        });

        res.json({ success: true, url: session.url });
    } catch (error) {
        console.error('Stripe Checkout Error:', error);
        res.status(500).json({ success: false, message: 'Failed to create checkout session', error: error.message });
    }
});

module.exports = router;
