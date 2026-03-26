const mongoose = require('mongoose');

const designSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a design name'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    image: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        required: [true, 'Please provide a category'],
        enum: ['anarkali', 'salwar', 'lehenga', 'frock', 'kurti', 'chudidar', 'palazzo', 'sharara', 'gown', 'uniform']
    },
    basePrice: {
        type: Number,
        required: [true, 'Please provide a base price']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

designSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Design', designSchema);
