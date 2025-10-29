import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import SettingsDropdown from '../common/SettingsDropdown';

const Header = () => {
    const { cart } = useCart();
    const { user, logout } = useAuth();
    const [showDropdown, setShowDropdown] = useState(false);

    return (
        <header className="bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg">
            <div className="container mx-auto px-4 py-4">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <div className="flex items-center space-x-2">
                        <Link to="/" className="text-3xl font-bold hover:text-gray-200 transition-colors">
                            🛍️ ShopHub
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="hidden md:flex space-x-8 items-center">
                        <Link to="/" className="hover:text-gray-200 transition-colors font-medium">
                            Home
                        </Link>
                        <Link to="/products" className="hover:text-gray-200 transition-colors font-medium">
                            Products
                        </Link>
                        <Link to="/game-zone" className="hover:text-gray-200 transition-colors font-medium bg-gradient-to-r from-yellow-500 to-orange-500 px-3 py-1 rounded-lg hover:from-yellow-600 hover:to-orange-600 flex items-center gap-1">
                            🎮 Game Zone
                        </Link>
                        {user && (
                            <>
                                <Link to="/my-orders" className="hover:text-gray-200 transition-colors font-medium">
                                    📦 My Orders
                                </Link>
                                <Link to="/sell" className="hover:text-gray-200 transition-colors font-medium bg-green-500 px-3 py-1 rounded-lg hover:bg-green-600">
                                    🚀 Sell Product
                                </Link>
                            </>
                        )}
                        <Link to="/cart" className="relative hover:text-gray-200 transition-colors font-medium">
                            Cart
                            {cart.totalItems > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                    {cart.totalItems}
                                </span>
                            )}
                        </Link>
                    </nav>

                    {/* Auth Section */}
                    <div className="flex items-center space-x-4">
                        {/* Settings Dropdown */}
                        <SettingsDropdown />
                        
                        {user ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                                >
                                    👤 {user.name}
                                </button>
                                {showDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                                        <Link
                                            to="/profile"
                                            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            to="/my-orders"
                                            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            My Orders
                                        </Link>
                                        <Link
                                            to="/addresses"
                                            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            📍 My Addresses
                                        </Link>
                                        <Link
                                            to="/game-zone"
                                            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            🎮 Game Zone
                                        </Link>
                                        <Link
                                            to="/sell"
                                            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                                            onClick={() => setShowDropdown(false)}
                                        >
                                            Sell Product
                                        </Link>
                                        <button
                                            onClick={() => {
                                                logout();
                                                setShowDropdown(false);
                                            }}
                                            className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <Link to="/register" className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                                    Sign Up
                                </Link>
                                <Link to="/login" className="bg-purple-700 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-800 transition-colors">
                                    Sign In
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;