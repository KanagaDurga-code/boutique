const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['custom', 'uniform', 'fabric'],
        required: true
    },
    fabricId: String,
    fabricName: String,
    designId: String,
    designName: String,
    measurements: {
        bust: Number,
        waist: Number,
        hip: Number,
        shoulder: Number,
        armLength: Number,
        dressLength: Number,
        inseam: Number
    },
    uniformDetails: {
        schoolName: String,
        studentName: String,
        class: String,
        uniformType: String,
        orderType: String,
        gender: String,
        shirtMeters: Number,
        bottomMeters: Number,
        size: String,
        quantity: Number,
        uniformImage: String,
        notes: String,
        measurements: mongoose.Schema.Types.Mixed
    },
    fabricMeters: Number,
    price: {
        type: Number,
        required: true
    },
    addedAt: {
        type: Date,
        default: Date.now
    }
});

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    items: [cartItemSchema],
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

cartSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Virtual for total price
cartSchema.virtual('totalPrice').get(function () {
    return this.items.reduce((sum, item) => sum + item.price, 0);
});

// Virtual for total items
cartSchema.virtual('totalItems').get(function () {
    return this.items.length;
});

module.exports = mongoose.model('Cart', cartSchema, 'carts');
