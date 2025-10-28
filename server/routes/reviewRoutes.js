const express = require('express');
const {
    getProductReviews,
    createReview,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Review routes for specific product
router.route('/products/:productId/reviews')
    .get(getProductReviews)           // Public - get all reviews for a product
    .post(protect, createReview);      // Private - create a review

// Review routes for specific review
router.route('/:id')
    .put(protect, updateReview)        // Private - update own review
    .delete(protect, deleteReview);    // Private - delete own review

module.exports = router;
