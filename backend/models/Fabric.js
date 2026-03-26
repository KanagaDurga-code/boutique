const mongoose = require('mongoose');

const fabricSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a fabric name'],
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Please provide a fabric type'],
        trim: true
    },
    color: {
        type: String,
        required: [true, 'Please provide a color'],
        trim: true
    },
    pricePerMeter: {
        type: Number,
        required: [true, 'Please provide price per meter']
    },
    stockInMeters: {
        type: Number,
        required: true,
        default: 0
    },
    image: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        trim: true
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

fabricSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Fabric', fabricSchema);
