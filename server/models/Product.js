const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    category: {
        type: String,
        required: true,
        trim: true,
    },
    image: {
        type: String,
        required: true,
    },
    images: [{
        type: String,
    }],
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
    },
    sellerName: {
        type: String,
        default: 'Premium Sellers India',
    },
    rating: {
        type: Number,
        default: 4,
        min: 0,
        max: 5,
    },
    numReviews: {
        type: Number,
        default: 0,
    },
    stock: {
        type: Number,
        default: 100,
        min: 0,
    },
    brand: {
        type: String,
        default: 'Premium Brand',
    },
    material: {
        type: String,
        default: 'High Quality Materials',
    },
    warranty: {
        type: String,
        default: 'Quality Guaranteed',
    },
    countInStock: {
        type: Number,
        default: 50,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Add index for better search performance
productSchema.index({ name: 'text', description: 'text', category: 'text' });
productSchema.index({ category: 1, price: 1, rating: -1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;