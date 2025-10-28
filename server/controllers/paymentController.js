const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');

// Initialize Razorpay instance (only if keys are present)
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    console.log('✅ Razorpay initialized');
} else {
    console.warn('⚠️ Razorpay keys not found in environment variables');
}

// Create Razorpay Order
exports.createRazorpayOrder = async (req, res) => {
    const { 
        amount, 
        currency = 'INR',
        products,
        shippingAddress,
        paymentMethod,
        razorpayMethod
    } = req.body;
    
    // Check if Razorpay is initialized
    if (!razorpay) {
        return res.status(500).json({
            success: false,
            message: 'Razorpay is not configured. Please contact administrator.'
        });
    }

    try {
        // Create order in database first with pending status
        const newOrder = new Order({
            user: req.user._id,
            products,
            shippingAddress,
            paymentMethod: paymentMethod || 'razorpay',
            paymentMode: razorpayMethod ? `Razorpay-${razorpayMethod}` : 'Razorpay',
            currency,
            totalPrice: amount,
            paymentStatus: 'pending',
            isPaid: false,
            orderStatus: 'Pending',
        });

        const savedOrder = await newOrder.save();

        // Create Razorpay order
        const options = {
            amount: Math.round(amount * 100), // Amount in paise (1 INR = 100 paise)
            currency: currency,
            receipt: `receipt_${savedOrder.orderNumber}`,
            payment_capture: 1, // Auto capture payment
        };

        const razorpayOrder = await razorpay.orders.create(options);

        // Update order with Razorpay order ID
        savedOrder.razorpayOrderId = razorpayOrder.id;
        await savedOrder.save();

        res.status(200).json({
            success: true,
            order: razorpayOrder,
            orderId: savedOrder._id,
            orderNumber: savedOrder.orderNumber,
            key_id: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('Razorpay Order Creation Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create Razorpay order',
            error: error.message,
        });
    }
};

// Verify Razorpay Payment
exports.verifyRazorpayPayment = async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        orderId,
    } = req.body;

    try {
        // Generate signature to verify payment
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        // Compare signatures
        const isAuthentic = expectedSignature === razorpay_signature;

        // Find the order
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        if (isAuthentic) {
            // Payment is verified, update order
            order.paymentStatus = 'success';
            order.isPaid = true;
            order.paidAt = Date.now();
            order.razorpayPaymentId = razorpay_payment_id;
            order.razorpaySignature = razorpay_signature;
            order.orderStatus = 'Processing';

            await order.save();

            res.status(200).json({
                success: true,
                message: 'Payment verified successfully',
                order,
            });
        } else {
            // Payment verification failed
            order.paymentStatus = 'failed';
            order.paymentFailureReason = 'Invalid signature - Payment verification failed';
            order.orderStatus = 'Payment Failed';
            await order.save();

            res.status(400).json({
                success: false,
                message: 'Payment verification failed - Invalid signature',
                order,
            });
        }
    } catch (error) {
        console.error('Payment Verification Error:', error);
        
        // Try to update order with failure reason
        try {
            if (req.body.orderId) {
                const order = await Order.findById(req.body.orderId);
                if (order) {
                    order.paymentStatus = 'failed';
                    order.paymentFailureReason = error.message;
                    order.orderStatus = 'Payment Failed';
                    await order.save();
                }
            }
        } catch (updateError) {
            console.error('Failed to update order with error:', updateError);
        }

        res.status(500).json({
            success: false,
            message: 'Payment verification failed',
            error: error.message,
        });
    }
};

// Handle Payment Failure
exports.handlePaymentFailure = async (req, res) => {
    const { orderId, error } = req.body;

    try {
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        order.paymentStatus = 'failed';
        order.paymentFailureReason = error || 'Payment cancelled or failed by user';
        order.orderStatus = 'Payment Failed';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Payment failure recorded',
            order,
        });
    } catch (err) {
        console.error('Failed to record payment failure:', err);
        res.status(500).json({
            success: false,
            message: 'Failed to record payment failure',
            error: err.message,
        });
    }
};