const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Get all reviews for a product
// @route   GET /api/products/:productId/reviews
// @access  Public
const getProductReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ productId: req.params.productId })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch reviews',
            error: error.message
        });
    }
};

// @desc    Create a new review
// @route   POST /api/products/:productId/reviews
// @access  Private (requires authentication)
const createReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const productId = req.params.productId;

        // Validate input
        if (!rating || !comment) {
            return res.status(400).json({
                success: false,
                message: 'Please provide rating and comment'
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check if user already reviewed this product
        const existingReview = await Review.findOne({
            productId,
            userId: req.user._id
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product'
            });
        }

        // Create review
        const review = await Review.create({
            productId,
            userId: req.user._id,
            rating: Number(rating),
            comment: comment.trim()
        });

        // Populate user info
        await review.populate('userId', 'name email');

        // Update product rating
        await updateProductRating(productId);

        res.status(201).json({
            success: true,
            message: 'Review created successfully',
            data: review
        });
    } catch (error) {
        console.error('Error creating review:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create review',
            error: error.message
        });
    }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private (own reviews only)
const updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;

        // Find review
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        // Check if user owns the review
        if (review.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own reviews'
            });
        }

        // Update review
        if (rating) {
            if (rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: 'Rating must be between 1 and 5'
                });
            }
            review.rating = Number(rating);
        }

        if (comment) {
            review.comment = comment.trim();
        }

        await review.save();
        await review.populate('userId', 'name email');

        // Update product rating
        await updateProductRating(review.productId);

        res.status(200).json({
            success: true,
            message: 'Review updated successfully',
            data: review
        });
    } catch (error) {
        console.error('Error updating review:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update review',
            error: error.message
        });
    }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (own reviews only)
const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        // Check if user owns the review
        if (review.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own reviews'
            });
        }

        const productId = review.productId;
        await review.deleteOne();

        // Update product rating
        await updateProductRating(productId);

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting review:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete review',
            error: error.message
        });
    }
};

// Helper function to update product rating
const updateProductRating = async (productId) => {
    try {
        const reviews = await Review.find({ productId });
        
        if (reviews.length === 0) {
            await Product.findByIdAndUpdate(productId, {
                rating: 0,
                numReviews: 0
            });
        } else {
            const avgRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
            await Product.findByIdAndUpdate(productId, {
                rating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
                numReviews: reviews.length
            });
        }
    } catch (error) {
        console.error('Error updating product rating:', error);
    }
};

module.exports = {
    getProductReviews,
    createReview,
    updateReview,
    deleteReview
};
