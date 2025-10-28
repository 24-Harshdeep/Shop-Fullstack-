const express = require('express');
const { 
    createOrder, 
    getOrderById, 
    updateOrderToPaid, 
    getMyOrders,
    updateOrderStatus,
    getAllOrders,
    cancelOrder
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// Route to create a new order
router.post('/', protect, createOrder);

// Route to get logged in user's orders
router.get('/myorders', protect, getMyOrders);

// Route to get all orders (Admin only)
router.get('/all', protect, admin, getAllOrders);

// Route to get order by ID
router.get('/:id', protect, getOrderById);

// Route to update order to paid
router.put('/:id/pay', protect, updateOrderToPaid);

// Route to cancel order (User can cancel their own order)
router.put('/:id/cancel', protect, cancelOrder);

// Route to update order status (Admin only)
router.put('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;