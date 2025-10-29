import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [redeemedCodes, setRedeemedCodes] = useState([]);
    const [loadingCodes, setLoadingCodes] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        email: ''
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || ''
            });
            fetchRedeemedCodes();
        }
    }, [user]);

    const fetchRedeemedCodes = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_BASE_URL}/api/games/my-discounts`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setRedeemedCodes(response.data);
        } catch (error) {
            console.error('Error fetching redeemed codes:', error);
        } finally {
            setLoadingCodes(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(
                `${API_BASE_URL}/api/users/profile`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update user in localStorage and context
            const updatedUser = response.data;
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            // Force a page reload to update the context
            window.location.reload();
            
            alert('✅ Profile updated successfully!');
            setEditing(false);
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center max-w-md">
                    <svg className="mx-auto h-24 w-24 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Not Logged In</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-8">Please log in to view your profile.</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-12">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
                        My Profile
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">Manage your account information</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Profile Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
                            {/* Avatar */}
                            <div className="relative inline-block mb-6">
                                <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-xl">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt={user.name} className="w-32 h-32 rounded-full object-cover" />
                                    ) : (
                                        <span>{user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}</span>
                                    )}
                                </div>
                                <div className="absolute bottom-0 right-0 w-10 h-10 bg-green-500 rounded-full border-4 border-white dark:border-gray-800 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            </div>

                            {/* User Info */}
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                                {user.name || 'User'}
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-1 flex items-center justify-center gap-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                {user.email}
                            </p>
                            <div className="mt-4">
                                <span className="inline-block bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-400 px-4 py-2 rounded-full text-sm font-semibold">
                                    {user.role || 'Customer'}
                                </span>
                            </div>

                            {/* Quick Actions */}
                            <div className="mt-8 space-y-3">
                                <button
                                    onClick={() => navigate('/orders')}
                                    className="w-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-4 py-3 rounded-lg font-semibold hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                    </svg>
                                    My Orders
                                </button>
                                <button
                                    onClick={() => navigate('/addresses')}
                                    className="w-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-4 py-3 rounded-lg font-semibold hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    </svg>
                                    Manage Addresses
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="w-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg font-semibold hover:bg-red-200 dark:hover:bg-red-900/50 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Profile Details & Edit Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                                    Account Information
                                </h3>
                                {!editing && (
                                    <button
                                        onClick={() => setEditing(true)}
                                        className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-all flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        Edit Profile
                                    </button>
                                )}
                            </div>

                            {!editing ? (
                                /* View Mode */
                                <div className="space-y-6">
                                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                                            Full Name
                                        </label>
                                        <p className="text-lg text-gray-800 dark:text-white font-semibold">
                                            {user.name || 'Not set'}
                                        </p>
                                    </div>

                                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                                            Email Address
                                        </label>
                                        <p className="text-lg text-gray-800 dark:text-white font-semibold flex items-center gap-2">
                                            {user.email}
                                            <span className="text-green-600 dark:text-green-400 text-sm">
                                                ✓ Verified
                                            </span>
                                        </p>
                                    </div>

                                    <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                                            Account Type
                                        </label>
                                        <p className="text-lg text-gray-800 dark:text-white font-semibold capitalize">
                                            {user.role || 'Customer'}
                                        </p>
                                    </div>

                                    <div className="pb-4">
                                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                                            Member Since
                                        </label>
                                        <p className="text-lg text-gray-800 dark:text-white font-semibold">
                                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            }) : 'Recently'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                /* Edit Mode */
                                <form onSubmit={handleUpdate} className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                            placeholder="Enter your full name"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Email Address *
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                            placeholder="Enter your email"
                                        />
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {loading ? 'Saving...' : 'Save Changes'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditing(false);
                                                setFormData({
                                                    name: user.name || '',
                                                    email: user.email || ''
                                                });
                                            }}
                                            disabled={loading}
                                            className="flex-1 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Account Stats */}
                        <div className="grid grid-cols-3 gap-4 mt-8">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center">
                                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                                    0
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Total Orders
                                </div>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center">
                                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                                    {user.addresses?.length || 0}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Saved Addresses
                                </div>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center">
                                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                                    ₹0
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Total Spent
                                </div>
                            </div>
                        </div>

                        {/* Redeemed Discount Codes Section */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mt-8">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                        🎁 My Redeemed Codes
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                        View and manage your discount codes from Game Zone
                                    </p>
                                </div>
                                <button
                                    onClick={() => navigate('/game-zone')}
                                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Play Games
                                </button>
                            </div>

                            {loadingCodes ? (
                                <div className="flex justify-center items-center py-12">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                                </div>
                            ) : redeemedCodes.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="text-6xl mb-4">🎮</div>
                                    <h4 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                                        No Redeemed Codes Yet
                                    </h4>
                                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                                        Play games to earn coins and redeem exciting discounts!
                                    </p>
                                    <button
                                        onClick={() => navigate('/game-zone')}
                                        className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                                    >
                                        Start Playing
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {redeemedCodes.map((code) => (
                                        <div
                                            key={code._id}
                                            className={`relative border-2 rounded-xl p-6 transition-all hover:shadow-lg ${
                                                code.isUsed
                                                    ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 opacity-75'
                                                    : code.expiresAt && new Date(code.expiresAt) < new Date()
                                                    ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
                                                    : 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                                            }`}
                                        >
                                            {/* Status Badge */}
                                            <div className="absolute top-4 right-4">
                                                {code.isUsed ? (
                                                    <span className="bg-gray-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                                                        ✓ Used
                                                    </span>
                                                ) : code.expiresAt && new Date(code.expiresAt) < new Date() ? (
                                                    <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                                                        ⚠ Expired
                                                    </span>
                                                ) : (
                                                    <span className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-semibold animate-pulse">
                                                        ✨ Active
                                                    </span>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {/* Code Info */}
                                                <div className="md:col-span-2">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="text-2xl">
                                                            {code.discountType === 'flat' ? '💰' : 
                                                             code.discountType === 'percentage' ? '📊' : 
                                                             code.discountType === 'shipping' ? '🚚' : '🎁'}
                                                        </span>
                                                        <h4 className="text-xl font-bold text-gray-800 dark:text-white">
                                                            {code.discountLabel}
                                                        </h4>
                                                    </div>
                                                    
                                                    <div className="bg-white dark:bg-gray-800 rounded-lg px-4 py-3 mb-3 border-2 border-dashed border-gray-300 dark:border-gray-600">
                                                        <div className="flex items-center justify-between">
                                                            <code className="text-lg font-mono font-bold text-purple-600 dark:text-purple-400">
                                                                {code.code}
                                                            </code>
                                                            <button
                                                                onClick={() => {
                                                                    navigator.clipboard.writeText(code.code);
                                                                    alert('✅ Code copied to clipboard!');
                                                                }}
                                                                className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-3 py-1 rounded-md text-sm font-semibold hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-all"
                                                            >
                                                                📋 Copy
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400">
                                                        <span className="flex items-center gap-1">
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                            {code.coinsRedeemed} coins redeemed
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                            Redeemed {new Date(code.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Expiry & Action */}
                                                <div className="flex flex-col justify-between items-end">
                                                    {code.expiresAt && (
                                                        <div className="text-right mb-2">
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                                                Expires on
                                                            </p>
                                                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                                {new Date(code.expiresAt).toLocaleDateString('en-US', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric'
                                                                })}
                                                            </p>
                                                        </div>
                                                    )}
                                                    
                                                    {!code.isUsed && code.expiresAt && new Date(code.expiresAt) > new Date() && (
                                                        <button
                                                            onClick={() => navigate('/cart')}
                                                            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all text-sm"
                                                        >
                                                            Use Now →
                                                        </button>
                                                    )}
                                                    
                                                    {code.isUsed && code.usedAt && (
                                                        <div className="text-right">
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                                                Used on
                                                            </p>
                                                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                                {new Date(code.usedAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Summary Stats */}
                            {redeemedCodes.length > 0 && (
                                <div className="mt-6 grid grid-cols-3 gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                            {redeemedCodes.length}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Total Redeemed
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                            {redeemedCodes.filter(c => !c.isUsed && new Date(c.expiresAt) > new Date()).length}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Active Codes
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                            {redeemedCodes.reduce((sum, c) => sum + c.coinsRedeemed, 0)}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Coins Spent
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;