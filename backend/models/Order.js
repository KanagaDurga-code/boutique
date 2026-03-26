const mongoose = require('mongoose');

const measurementsSchema = mongoose.Schema.Types.Mixed;

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    orderType: {
        type: String,
        enum: ['custom', 'uniform', 'fabric'],
        required: true
    },
    // For custom orders
    fabricId: String,
    fabricName: String,
    designId: String,
    designName: String,
    fabricMeters: Number,
    shirtMeters: Number,
    bottomMeters: Number,
    stitchingCost: Number,
    referenceImage: String,
    notes: String,

    // For uniform orders
    schoolName: String,
    studentName: String,
    class: String,
    gender: {
        type: String,
        enum: ['boy', 'girl'],
        default: 'girl'
    },
    uniformType: {
        type: String,
        enum: ['shirt', 'pant', 'skirt', 'boy_set', 'girl_set', 'full_set', null]
    },
    size: {
        type: String,
        default: 'Custom'
    },
    uniformImage: String,
    quantity: {
        type: Number,
        default: 1
    },
    pricePerUnit: Number,

    // Common fields
    measurements: measurementsSchema,
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['placed', 'stitching', 'ready', 'delivered', 'cancelled'],
        default: 'placed'
    },
    customerName: String,
    customerPhone: String,
    customerAddress: String,
    paymentMethod: {
        type: String,
        default: 'cod'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    feedback: String,
    rating: {
        type: Number,
        min: 1,
        max: 5
    }
});

// Generate order ID before validation
orderSchema.pre('validate', function (next) {
    if (!this.orderId) {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        const counter = Math.floor(Math.random() * 1000).toString(36).toUpperCase();
        this.orderId = `ORD${timestamp}${random}${counter}`;
    }
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Order', orderSchema, 'orders');
