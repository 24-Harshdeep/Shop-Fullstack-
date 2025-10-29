import React from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';

const CartPage = () => {
    const { cart, removeItemFromCart, updateQuantity, clearCart } = useCart();
    const navigate = useNavigate();

    const handleQuantityChange = (id, newQuantity) => {
        if (newQuantity < 1) {
            removeItemFromCart(id);
        } else {
            updateQuantity(id, newQuantity);
        }
    };

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">🛒</div>
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">Your Cart is Empty</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">Looks like you haven't added anything to your cart yet.</p>
                    <Link 
                        to="/" 
                        className="bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-700 dark:to-blue-700 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 dark:hover:from-purple-600 dark:hover:to-blue-600 transition-all inline-block"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-800 dark:text-white">Shopping Cart</h1>
                    <button
                        onClick={clearCart}
                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold"
                    >
                        Clear Cart
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.items.map((item) => (
                            <div key={item._id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex items-center gap-6">
                                {/* Product Image */}
                                <img
                                    src={item.image || 'https://via.placeholder.com/150'}
                                    alt={item.name}
                                    className="w-32 h-32 object-cover rounded-lg"
                                />

                                {/* Product Info */}
                                <div className="flex-1">
                                    <Link to={`/product/${item._id}`}>
                                        <h3 className="text-xl font-bold text-gray-800 dark:text-white hover:text-purple-600 dark:hover:text-purple-400 mb-2">
                                            {item.name}
                                        </h3>
                                    </Link>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{item.description}</p>
                                    {item.category && (
                                        <span className="inline-block bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full text-sm font-semibold">
                                            {item.category}
                                        </span>
                                    )}
                                </div>

                                {/* Quantity & Price */}
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-4">
                                        ₹{item.price.toFixed(0)}
                                    </p>

                                    {/* Quantity Controls */}
                                    <div className="flex items-center justify-center gap-3 mb-4">
                                        <button
                                            onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                                            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 w-8 h-8 rounded-full font-bold dark:text-white"
                                        >
                                            -
                                        </button>
                                        <span className="text-lg font-semibold w-8 text-center dark:text-white">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                                            className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 w-8 h-8 rounded-full font-bold dark:text-white"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Remove Button */}
                                    <button
                                        onClick={() => removeItemFromCart(item._id)}
                                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-sm font-semibold"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sticky top-4">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Order Summary</h2>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Subtotal ({cart.totalItems} items)</span>
                                    <span>${cart.totalAmount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Shipping</span>
                                    <span className="text-green-600 dark:text-green-400 font-semibold">FREE</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Tax (Estimated)</span>
                                    <span>${(cart.totalAmount * 0.1).toFixed(2)}</span>
                                </div>
                                <div className="border-t dark:border-gray-700 pt-3 mt-3">
                                    <div className="flex justify-between text-xl font-bold text-gray-800 dark:text-white">
                                        <span>Total</span>
                                        <span>${(cart.totalAmount * 1.1).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-700 dark:to-blue-700 text-white py-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 dark:hover:from-purple-600 dark:hover:to-blue-600 transition-all transform hover:scale-105 mb-4"
                            >
                                Proceed to Checkout
                            </button>

                            <Link
                                to="/"
                                className="block text-center text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold"
                            >
                                Continue Shopping
                            </Link>

                            {/* Features */}
                            <div className="mt-6 pt-6 border-t dark:border-gray-700 space-y-3">
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="text-2xl">✓</span>
                                    <span>Free shipping on orders over $50</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="text-2xl">✓</span>
                                    <span>Secure checkout</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="text-2xl">✓</span>
                                    <span>Easy returns within 30 days</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-800">Shopping Cart</h1>
                    <button
                        onClick={clearCart}
                        className="text-red-600 hover:text-red-700 font-semibold"
                    >
                        Clear Cart
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.items.map((item) => (
                            <div key={item._id} className="bg-white rounded-lg shadow-md p-6 flex items-center gap-6">
                                {/* Product Image */}
                                <img
                                    src={item.image || 'https://via.placeholder.com/150'}
                                    alt={item.name}
                                    className="w-32 h-32 object-cover rounded-lg"
                                />

                                {/* Product Info */}
                                <div className="flex-1">
                                    <Link to={`/product/${item._id}`}>
                                        <h3 className="text-xl font-bold text-gray-800 hover:text-purple-600 mb-2">
                                            {item.name}
                                        </h3>
                                    </Link>
                                    <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                                    {item.category && (
                                        <span className="inline-block bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-sm font-semibold">
                                            {item.category}
                                        </span>
                                    )}
                                </div>

                                {/* Quantity & Price */}
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-purple-600 mb-4">
                                        ₹{item.price.toFixed(0)}
                                    </p>

                                    {/* Quantity Controls */}
                                    <div className="flex items-center justify-center gap-3 mb-4">
                                        <button
                                            onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                                            className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-full font-bold"
                                        >
                                            -
                                        </button>
                                        <span className="text-lg font-semibold w-8 text-center">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                                            className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-full font-bold"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Remove Button */}
                                    <button
                                        onClick={() => removeItemFromCart(item._id)}
                                        className="text-red-600 hover:text-red-700 text-sm font-semibold"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal ({cart.totalItems} items)</span>
                                    <span>${cart.totalAmount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping</span>
                                    <span className="text-green-600 font-semibold">FREE</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Tax (Estimated)</span>
                                    <span>${(cart.totalAmount * 0.1).toFixed(2)}</span>
                                </div>
                                <div className="border-t pt-3 mt-3">
                                    <div className="flex justify-between text-xl font-bold text-gray-800">
                                        <span>Total</span>
                                        <span>${(cart.totalAmount * 1.1).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 mb-4"
                            >
                                Proceed to Checkout
                            </button>

                            <Link
                                to="/"
                                className="block text-center text-purple-600 hover:text-purple-700 font-semibold"
                            >
                                Continue Shopping
                            </Link>

                            {/* Features */}
                            <div className="mt-6 pt-6 border-t space-y-3">
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-2xl">✓</span>
                                    <span>Free shipping on orders over $50</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-2xl">✓</span>
                                    <span>Secure checkout</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-2xl">✓</span>
                                    <span>Easy returns within 30 days</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;