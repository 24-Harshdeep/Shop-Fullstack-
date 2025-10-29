import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { getMethodName } from '../utils/razorpay';

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            
            console.log('📦 Fetching orders...');
            console.log('Token exists:', !!token);
            
            if (!token) {
                console.log('❌ No token found, redirecting to login');
                navigate('/login');
                return;
            }

            console.log('📡 Making request to:', `${API_BASE_URL}/api/orders/myorders`);
            const response = await axios.get(`${API_BASE_URL}/api/orders/myorders`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log('📥 Response received:', response.data);
            console.log('Orders count:', response.data.orders?.length || 0);

            if (response.data.success) {
                setOrders(response.data.orders);
                console.log('✅ Orders set successfully');
            } else {
                console.log('⚠️ Response success is false');
                setError('Failed to load orders');
            }
        } catch (err) {
            console.error('❌ Error fetching orders:', err);
            console.error('Error response:', err.response?.data);
            console.error('Error status:', err.response?.status);
            setError(err.response?.data?.message || 'Failed to load orders. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
        const reason = prompt('Please provide a reason for cancellation (optional):');
        
        if (reason === null) {
            // User clicked cancel on prompt
            return;
        }

        if (!confirm('Are you sure you want to cancel this order?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(
                `${API_BASE_URL}/api/orders/${orderId}/cancel`,
                { reason: reason || 'Cancelled by user' },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                alert('✅ Order cancelled successfully!');
                // Refresh orders list
                fetchOrders();
            }
        } catch (err) {
            console.error('❌ Error cancelling order:', err);
            alert(err.response?.data?.message || 'Failed to cancel order. Please try again.');
        }
    };

    const getPaymentStatusBadge = (status) => {
        const badges = {
            pending: {
                bg: 'bg-yellow-100 dark:bg-yellow-900/30',
                text: 'text-yellow-800 dark:text-yellow-400',
                label: 'Pending'
            },
            success: {
                bg: 'bg-green-100 dark:bg-green-900/30',
                text: 'text-green-800 dark:text-green-400',
                label: 'Paid'
            },
            failed: {
                bg: 'bg-red-100 dark:bg-red-900/30',
                text: 'text-red-800 dark:text-red-400',
                label: 'Failed'
            }
        };

        const badge = badges[status] || badges.pending;

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}>
                {badge.label}
            </span>
        );
    };

    const getOrderStatusBadge = (status) => {
        const badges = {
            'Pending': {
                bg: 'bg-blue-100 dark:bg-blue-900/30',
                text: 'text-blue-800 dark:text-blue-400'
            },
            'Processing': {
                bg: 'bg-purple-100 dark:bg-purple-900/30',
                text: 'text-purple-800 dark:text-purple-400'
            },
            'Shipped': {
                bg: 'bg-indigo-100 dark:bg-indigo-900/30',
                text: 'text-indigo-800 dark:text-indigo-400'
            },
            'Delivered': {
                bg: 'bg-green-100 dark:bg-green-900/30',
                text: 'text-green-800 dark:text-green-400'
            },
            'Cancelled': {
                bg: 'bg-gray-100 dark:bg-gray-900/30',
                text: 'text-gray-800 dark:text-gray-400'
            },
            'Payment Failed': {
                bg: 'bg-red-100 dark:bg-red-900/30',
                text: 'text-red-800 dark:text-red-400'
            }
        };

        const badge = badges[status] || badges.Pending;

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}>
                {status}
            </span>
        );
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return `₹${price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading your orders...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-16">
                <div className="max-w-2xl mx-auto px-4 text-center">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12">
                        <svg className="mx-auto h-24 w-24 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Error Loading Orders</h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>
                        <button
                            onClick={fetchOrders}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-12">
            <div className="max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
                        My Orders
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">Track and manage your orders</p>
                </div>

                {/* Orders List */}
                {orders.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                        <svg className="mx-auto h-24 w-24 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">No Orders Yet</h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-8">Start shopping to see your orders here.</p>
                        <button
                            onClick={() => navigate('/products')}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div 
                                key={order._id} 
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                            >
                                {/* Order Header */}
                                <div className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <div className="flex flex-wrap justify-between items-center gap-4">
                                        <div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">Order Number</p>
                                            <p className="text-lg font-bold text-gray-800 dark:text-white">{order.orderNumber}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-gray-600 dark:text-gray-400">Order Date</p>
                                            <p className="text-sm font-semibold text-gray-800 dark:text-white">{formatDate(order.createdAt)}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            {getOrderStatusBadge(order.orderStatus)}
                                            {getPaymentStatusBadge(order.paymentStatus)}
                                        </div>
                                    </div>
                                </div>

                                {/* Order Details */}
                                <div className="px-6 py-4">
                                    {/* Products */}
                                    <div className="mb-4">
                                        <h3 className="font-semibold text-gray-800 dark:text-white mb-3 flex items-center">
                                            <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                            </svg>
                                            Items ({order.products.length})
                                        </h3>
                                        <div className="space-y-2">
                                            {order.products.map((item, index) => (
                                                <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                                    <div className="w-16 h-16 bg-gray-200 dark:bg-gray-600 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                                                        {item.image ? (
                                                            <img 
                                                                src={item.image} 
                                                                alt={item.name || 'Product'}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    e.target.onerror = null;
                                                                    e.target.src = 'https://via.placeholder.com/64?text=No+Image';
                                                                }}
                                                            />
                                                        ) : (
                                                            <span className="text-2xl">📦</span>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-medium text-gray-800 dark:text-white truncate">{item.name || 'Product'}</p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                                                    </div>
                                                    <p className="font-semibold text-purple-600 dark:text-purple-400 flex-shrink-0">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Shipping & Payment Info */}
                                    <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        {/* Shipping Address */}
                                        <div>
                                            <h4 className="font-semibold text-gray-800 dark:text-white mb-2 flex items-center">
                                                <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                </svg>
                                                Shipping Address
                                            </h4>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                <p className="font-medium text-gray-800 dark:text-white">{order.shippingAddress.fullName}</p>
                                                <p>{order.shippingAddress.address}</p>
                                                <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                                                <p>{order.shippingAddress.country}</p>
                                                {order.shippingAddress.phone && <p>📞 {order.shippingAddress.phone}</p>}
                                            </div>
                                        </div>

                                        {/* Payment Info */}
                                        <div>
                                            <h4 className="font-semibold text-gray-800 dark:text-white mb-2 flex items-center">
                                                <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                                </svg>
                                                Payment Details
                                            </h4>
                                            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                                                <p>
                                                    <span className="font-medium text-gray-800 dark:text-white">Method: </span>
                                                    {order.paymentMode || getMethodName(order.paymentMethod)}
                                                </p>
                                                <p>
                                                    <span className="font-medium text-gray-800 dark:text-white">Total: </span>
                                                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                                                        {formatPrice(order.totalPrice)}
                                                    </span>
                                                </p>
                                                {order.paidAt && (
                                                    <p>
                                                        <span className="font-medium text-gray-800 dark:text-white">Paid At: </span>
                                                        {formatDate(order.paidAt)}
                                                    </p>
                                                )}
                                                {order.paymentFailureReason && (
                                                    <p className="text-red-600 dark:text-red-400">
                                                        <span className="font-medium">Failure Reason: </span>
                                                        {order.paymentFailureReason}
                                                    </p>
                                                )}
                                                {order.trackingNumber && (
                                                    <p>
                                                        <span className="font-medium text-gray-800 dark:text-white">Tracking: </span>
                                                        {order.trackingNumber}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    {order.orderStatus !== 'Cancelled' && 
                                     order.orderStatus !== 'Delivered' && 
                                     order.orderStatus !== 'Shipped' && (
                                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <button
                                                onClick={() => handleCancelOrder(order._id)}
                                                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-semibold transition-all flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                                Cancel Order
                                            </button>
                                        </div>
                                    )}

                                    {/* Cancellation Info */}
                                    {order.orderStatus === 'Cancelled' && (
                                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                                                <p className="text-red-800 dark:text-red-400 font-semibold mb-1">
                                                    Order Cancelled
                                                </p>
                                                {order.cancellationReason && (
                                                    <p className="text-sm text-red-600 dark:text-red-400">
                                                        Reason: {order.cancellationReason}
                                                    </p>
                                                )}
                                                {order.cancelledAt && (
                                                    <p className="text-sm text-red-600 dark:text-red-400">
                                                        Cancelled on: {formatDate(order.cancelledAt)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrdersPage;
