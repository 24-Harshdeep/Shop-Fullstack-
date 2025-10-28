const mongoose = require('mongoose');

const discountCodeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    code: {
        type: String,
        required: true,
        unique: true
    },
    discountType: {
        type: String,
        enum: ['flat', 'percentage', 'shipping'],
        required: true
    },
    discountValue: {
        type: Number,
        required: true
    },
    discountLabel: {
        type: String,
        required: true
    },
    coinsRedeemed: {
        type: Number,
        required: true
    },
    isUsed: {
        type: Boolean,
        default: false
    },
    usedAt: {
        type: Date,
        default: null
    },
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('DiscountCode', discountCodeSchema);
