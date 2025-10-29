import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config/api';
import axios from 'axios';
import { Link } from 'react-router-dom';

const MyOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const response = await axios.get(`${API_BASE_URL}/api/orders/myorders`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setOrders(response.data.orders || []);
                setError(null);
            } catch (err) {
                console.error('Error fetching orders:', err);
                setError('Failed to load orders. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchOrders();
        }
    }, [user]);

    const handleCancelOrder = async (orderId) => {
        const reason = prompt('Please provide a reason for cancellation (optional):');
        
        if (reason === null) {
            return;
        }

        if (!window.confirm('Are you sure you want to cancel this order?')) {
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
                // Refresh orders
                const ordersResponse = await axios.get(`${API_BASE_URL}/api/orders/myorders`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrders(ordersResponse.data.orders || []);
            }
        } catch (err) {
            console.error('Error cancelling order:', err);
            alert(err.response?.data?.message || 'Failed to cancel order. Please try again.');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300';
            case 'Processing':
                return 'bg-blue-100 text-blue-800 border-blue-300';
            case 'Shipped':
                return 'bg-purple-100 text-purple-800 border-purple-300';
            case 'Delivered':
                return 'bg-green-100 text-green-800 border-green-300';
            case 'Cancelled':
                return 'bg-red-100 text-red-800 border-red-300';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Pending':
                return '⏱️';
            case 'Processing':
                return '⚙️';
            case 'Shipped':
                return '🚚';
            case 'Delivered':
                return '✅';
            case 'Cancelled':
                return '❌';
            default:
                return '📦';
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Please login to view your orders</h2>
                    <Link to="/login" className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">My Orders</h1>
                    <p className="text-xl text-gray-100">Track and manage your orders</p>
                </div>
            </section>

            {/* Orders Content */}
            <section className="container mx-auto px-4 py-12">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-600"></div>
                    </div>
                ) : error ? (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                        {error}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-lg shadow-lg">
                        <div className="text-6xl mb-4">📦</div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h3>
                        <p className="text-gray-600 mb-6">Start shopping and your orders will appear here</p>
                        <Link to="/products" className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 inline-block">
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                {/* Order Header */}
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                        <div>
                                            <p className="text-sm text-gray-600">Order ID</p>
                                            <p className="font-mono text-sm font-semibold text-gray-800">
                                                #{order._id.slice(-8).toUpperCase()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Order Date</p>
                                            <p className="font-semibold text-gray-800">
                                                {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Total Amount</p>
                                            <p className="text-2xl font-bold text-purple-600">
                                                ₹{order.totalPrice?.toFixed(0) || '0'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(order.orderStatus || 'Pending')}`}>
                                                {getStatusIcon(order.orderStatus || 'Pending')} {order.orderStatus || 'Pending'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="px-6 py-4">
                                    <h3 className="font-semibold text-gray-800 mb-3">Order Items</h3>
                                    <div className="space-y-3">
                                        {order.products && order.products.map((item, index) => (
                                            <div key={index} className="flex items-center gap-4 pb-3 border-b border-gray-100 last:border-0">
                                                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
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
                                                    <p className="font-semibold text-gray-800 truncate">
                                                        {item.name || 'Product'}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        Quantity: {item.quantity} × ₹{item.price?.toFixed(0) || '0'}
                                                    </p>
                                                </div>
                                                <div className="font-semibold text-gray-800 flex-shrink-0">
                                                    ₹{((item.price || 0) * item.quantity).toFixed(0)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Shipping Address */}
                                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <h4 className="font-semibold text-gray-800 mb-2">📍 Shipping Address</h4>
                                            <p className="text-sm text-gray-600">
                                                {order.shippingAddress?.address}<br />
                                                {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}<br />
                                                {order.shippingAddress?.country}
                                            </p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-800 mb-2">💳 Payment Method</h4>
                                            <p className="text-sm text-gray-600">{order.paymentMethod}</p>
                                            {order.isPaid ? (
                                                <p className="text-sm text-green-600 font-semibold mt-1">✓ Paid</p>
                                            ) : (
                                                <p className="text-sm text-yellow-600 font-semibold mt-1">⏱ Payment Pending</p>
                                            )}
                                            {order.trackingNumber && (
                                                <div className="mt-2">
                                                    <p className="text-sm font-semibold text-gray-800">Tracking Number:</p>
                                                    <p className="text-sm font-mono text-purple-600">{order.trackingNumber}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    {order.orderStatus !== 'Cancelled' && 
                                     order.orderStatus !== 'Delivered' && 
                                     order.orderStatus !== 'Shipped' && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <button
                                                onClick={() => handleCancelOrder(order._id)}
                                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2"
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
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <div className="bg-red-50 p-3 rounded-lg">
                                                <p className="text-red-800 font-semibold mb-1 text-sm">
                                                    ❌ Order Cancelled
                                                </p>
                                                {order.cancellationReason && (
                                                    <p className="text-xs text-red-600">
                                                        Reason: {order.cancellationReason}
                                                    </p>
                                                )}
                                                {order.cancelledAt && (
                                                    <p className="text-xs text-red-600">
                                                        Cancelled on: {new Date(order.cancelledAt).toLocaleDateString()}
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
            </section>
        </div>
    );
};

export default MyOrders;
