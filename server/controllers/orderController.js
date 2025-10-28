const Order = require('../models/Order');

// Create a new order (COD or direct orders)
exports.createOrder = async (req, res) => {
    const { 
        products, 
        shippingAddress, 
        paymentMethod, 
        totalPrice,
        paymentMode 
    } = req.body;

    try {
        console.log('📦 Creating new order...');
        console.log('User:', req.user ? req.user._id : 'No user in request');
        console.log('Request body:', {
            productsCount: products?.length,
            shippingAddress,
            paymentMethod,
            paymentMode,
            totalPrice
        });

        // Check if user is authenticated
        if (!req.user || !req.user._id) {
            console.error('❌ No authenticated user found');
            return res.status(401).json({ 
                success: false, 
                message: 'You must be logged in to place an order' 
            });
        }

        // Validate required fields
        if (!products || products.length === 0) {
            console.error('❌ No products in order');
            return res.status(400).json({ 
                success: false, 
                message: 'No products in order. Please add items to cart first.' 
            });
        }

        if (!shippingAddress) {
            console.error('❌ No shipping address provided');
            return res.status(400).json({ 
                success: false, 
                message: 'Shipping address is required' 
            });
        }

        // Validate shipping address fields
        const requiredFields = ['address', 'city', 'postalCode', 'country'];
        const missingFields = requiredFields.filter(field => !shippingAddress[field]);
        
        if (missingFields.length > 0) {
            console.error('❌ Missing required shipping address fields:', missingFields);
            return res.status(400).json({ 
                success: false, 
                message: `Shipping address is incomplete. Missing: ${missingFields.join(', ')}` 
            });
        }

        if (!totalPrice || totalPrice <= 0) {
            console.error('❌ Invalid total price');
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid order total' 
            });
        }

        console.log('✅ All validations passed');

        const order = new Order({
            user: req.user._id,
            products,
            shippingAddress,
            paymentMethod: paymentMethod || 'cod',
            paymentMode: paymentMode || (paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod),
            currency: 'INR',
            totalPrice,
            paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
            isPaid: false,
            orderStatus: 'Pending',
        });

        const createdOrder = await order.save();
        console.log('✅ Order created successfully!');
        console.log('Order ID:', createdOrder._id);
        console.log('Order Number:', createdOrder.orderNumber);
        
        res.status(201).json({ 
            success: true, 
            order: createdOrder,
            message: 'Order placed successfully!'
        });
    } catch (error) {
        console.error('❌ Order creation error:', error.message);
        console.error('Error stack:', error.stack);
        
        // Send detailed error message
        let errorMessage = 'Failed to create order. ';
        if (error.message.includes('validation')) {
            errorMessage += 'Please check all required fields.';
        } else if (error.message.includes('duplicate')) {
            errorMessage += 'Duplicate order detected.';
        } else {
            errorMessage += error.message || 'Please try again.';
        }
        
        res.status(400).json({ 
            success: false, 
            message: errorMessage,
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email')
            .populate('products.product');

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }

        res.json({ 
            success: true, 
            order 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Update order to paid
exports.updateOrderToPaid = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }

        order.isPaid = true;
        order.paidAt = Date.now();
        order.paymentStatus = 'success';
        order.orderStatus = 'Processing';

        const updatedOrder = await order.save();
        res.json({ 
            success: true, 
            order: updatedOrder 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Get logged in user's orders
exports.getMyOrders = async (req, res) => {
    try {
        console.log('📦 Fetching orders for user:', req.user._id);
        console.log('User email:', req.user.email);
        
        const orders = await Order.find({ user: req.user._id })
            .populate({
                path: 'products.product',
                select: 'name price image images description category'
            })
            .sort({ createdAt: -1 })
            .lean(); // Use lean for better performance
        
        console.log(`✅ Found ${orders.length} orders for user`);
        
        if (orders.length > 0) {
            console.log('First order number:', orders[0].orderNumber);
            console.log('First order total:', orders[0].totalPrice);
            
            // Flatten product details for easier frontend access
            orders.forEach(order => {
                if (order.products && order.products.length > 0) {
                    order.products = order.products.map(item => ({
                        ...item,
                        // Flatten product details
                        name: item.product?.name || item.name || 'Product',
                        price: item.product?.price || item.price || 0,
                        image: item.product?.image || item.product?.images?.[0] || item.image || null,
                        description: item.product?.description || item.description || '',
                        category: item.product?.category || item.category || ''
                    }));
                }
            });
        }
        
        res.json({ success: true, orders });
    } catch (error) {
        console.error('❌ Error fetching orders:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Update order status (Admin/Seller only)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus, trackingNumber } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }

        if (orderStatus) {
            order.orderStatus = orderStatus;
            if (orderStatus === 'Delivered') {
                order.isDelivered = true;
                order.deliveredAt = Date.now();
                // Mark as paid when delivered for COD orders
                if (order.paymentMethod === 'cod' && !order.isPaid) {
                    order.isPaid = true;
                    order.paidAt = Date.now();
                    order.paymentStatus = 'success';
                }
            }
        }

        if (trackingNumber) {
            order.trackingNumber = trackingNumber;
        }

        const updatedOrder = await order.save();
        res.json({ success: true, order: updatedOrder });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Get all orders (Admin/Seller only)
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate('user', 'name email')
            .populate('products.product')
            .sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Cancel order (User can cancel their own order)
exports.cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }

        // Check if user owns this order
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ 
                success: false, 
                message: 'You are not authorized to cancel this order' 
            });
        }

        // Check if order can be cancelled
        const cannotCancelStatuses = ['Shipped', 'Delivered', 'Cancelled'];
        if (cannotCancelStatuses.includes(order.orderStatus)) {
            return res.status(400).json({ 
                success: false, 
                message: `Order cannot be cancelled. Current status: ${order.orderStatus}` 
            });
        }

        // Cancel the order
        order.orderStatus = 'Cancelled';
        order.cancelledAt = Date.now();
        order.cancellationReason = req.body.reason || 'Cancelled by user';

        const updatedOrder = await order.save();
        
        console.log(`✅ Order ${order.orderNumber} cancelled by user ${req.user.email}`);
        
        res.json({ 
            success: true, 
            order: updatedOrder,
            message: 'Order cancelled successfully'
        });
    } catch (error) {
        console.error('❌ Error cancelling order:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};