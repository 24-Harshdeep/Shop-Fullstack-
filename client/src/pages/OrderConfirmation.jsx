import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const OrderConfirmation = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { clearCart } = useCart();
    const { orderId, orderNumber, shippingInfo, items = [], total } = location.state || {};

    useEffect(() => {
        // Cart is already cleared in CheckoutPage
        if (!orderId) {
            // Redirect if no order data
            navigate('/');
        }
    }, [orderId, navigate]);

    if (!orderId) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-16">
            <div className="max-w-3xl mx-auto px-4">
                {/* Success Animation */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
                        <svg className="w-16 h-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Order Confirmed!</h1>
                    <p className="text-lg text-gray-600">Thank you for your purchase</p>
                </div>

                {/* Order Details Card */}
                <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
                    <div className="border-b border-gray-200 pb-6 mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Order Details</h2>
                        <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                                <span className="text-gray-600">Order Number:</span>
                                <span className="font-mono font-bold text-purple-600">{orderNumber || orderId}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="text-gray-600">Order ID:</span>
                                <span className="font-mono text-sm text-gray-500">{orderId}</span>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Information */}
                    {shippingInfo && (
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">Shipping Address</h3>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <p className="text-gray-700">{shippingInfo.fullName}</p>
                                <p className="text-gray-600">{shippingInfo.address}</p>
                                <p className="text-gray-600">
                                    {shippingInfo.city}, {shippingInfo.postalCode}
                                </p>
                                <p className="text-gray-600">{shippingInfo.country}</p>
                                <p className="text-gray-600">Phone: {shippingInfo.phone}</p>
                            </div>
                        </div>
                    )}

                    {/* Order Items */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Items</h3>
                        <div className="space-y-3">
                            {items.map((item) => (
                                <div key={item._id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                                    <img 
                                        src={item.image || 'https://via.placeholder.com/80'} 
                                        alt={item.name}
                                        className="w-20 h-20 object-cover rounded-lg"
                                    />
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-gray-800">{item.name}</h4>
                                        <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-800">
                                            ₹{(item.price * item.quantity).toFixed(0)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Total */}
                    <div className="border-t border-gray-200 pt-6">
                        <div className="flex justify-between items-center">
                            <span className="text-xl font-bold text-gray-800">Total Paid</span>
                            <span className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                                ₹{total.toFixed(0)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* What's Next */}
                <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">What's Next?</h3>
                    <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-purple-600 font-bold">1</span>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">Order Confirmation Email</p>
                                <p className="text-sm text-gray-600">Check your email for order confirmation and receipt</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-purple-600 font-bold">2</span>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">Processing</p>
                                <p className="text-sm text-gray-600">We'll process your order within 1-2 business days</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-purple-600 font-bold">3</span>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">Shipping</p>
                                <p className="text-sm text-gray-600">Your order will be shipped and you'll receive tracking information</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                        to="/my-orders"
                        className="flex-1 text-center bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                    >
                        Track Your Order
                    </Link>
                    <Link
                        to="/products"
                        className="flex-1 text-center border-2 border-purple-600 text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition-all"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;