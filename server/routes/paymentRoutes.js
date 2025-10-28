const express = require('express');
const router = express.Router();
const { 
    createRazorpayOrder, 
    verifyRazorpayPayment,
    handlePaymentFailure
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// Razorpay Routes
router.post('/razorpay/create-order', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpayPayment);
router.post('/razorpay/failure', protect, handlePaymentFailure);

// Get Razorpay Key ID (for frontend)
router.get('/razorpay/key', (req, res) => {
    res.status(200).json({
        key: process.env.RAZORPAY_KEY_ID
    });
});

module.exports = router;