import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const Rewards = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [gameStats, setGameStats] = useState(null);
    const [selectedReward, setSelectedReward] = useState(null);
    const [discountCode, setDiscountCode] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        loadStats();
    }, [user, navigate]);

    const loadStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/games/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGameStats(response.data);
        } catch (error) {
            console.error('Error loading stats:', error);
            // Fallback to localStorage
            const savedStats = localStorage.getItem('gameStats');
            if (savedStats) {
                setGameStats(JSON.parse(savedStats));
            }
        } finally {
            setLoading(false);
        }
    };

    const rewards = [
        {
            id: 'flat50',
            name: '₹50 OFF',
            description: 'Get ₹50 discount on your next order',
            coins: 50,
            icon: '💰',
            type: 'flat',
            color: 'from-green-500 to-emerald-500'
        },
        {
            id: 'flat100',
            name: '₹100 OFF',
            description: 'Get ₹100 discount on your next order',
            coins: 100,
            icon: '💸',
            type: 'flat',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            id: 'flat200',
            name: '₹200 OFF',
            description: 'Get ₹200 discount on your next order',
            coins: 200,
            icon: '🎁',
            type: 'flat',
            color: 'from-purple-500 to-pink-500'
        },
        {
            id: 'percent10',
            name: '10% OFF',
            description: 'Get 10% discount on your entire cart',
            coins: 100,
            icon: '🔟',
            type: 'percentage',
            color: 'from-orange-500 to-red-500'
        },
        {
            id: 'percent20',
            name: '20% OFF',
            description: 'Get 20% discount on your entire cart',
            coins: 200,
            icon: '🎯',
            type: 'percentage',
            color: 'from-pink-500 to-rose-500'
        },
        {
            id: 'shipping',
            name: 'FREE SHIPPING',
            description: 'Get free shipping on your next order',
            coins: 50,
            icon: '🚚',
            type: 'shipping',
            color: 'from-yellow-500 to-amber-500'
        }
    ];

    const handleRedeem = async (reward) => {
        if (!gameStats || gameStats.coins < reward.coins) {
            alert('Insufficient coins!');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_BASE_URL}/api/games/redeem`,
                {
                    coinsToRedeem: reward.coins,
                    discountType: reward.type
                },
                { headers: { Authorization: `Bearer ${token}` }}
            );

            setDiscountCode(response.data.discountCode);
            setSelectedReward(reward);
            setShowSuccess(true);
            
            // Update stats
            loadStats();
            
            // Hide success message after 5 seconds
            setTimeout(() => setShowSuccess(false), 5000);
        } catch (error) {
            console.error('Error redeeming coins:', error);
            alert(error.response?.data?.message || 'Error redeeming coins');
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(discountCode);
        alert('Discount code copied to clipboard!');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-white text-2xl">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                        <span className="animate-bounce">🎁</span>
                        Rewards Store
                        <span className="animate-bounce animation-delay-500">🏆</span>
                    </h1>
                    <p className="text-purple-200 text-lg">Redeem your coins for amazing discounts!</p>
                </div>

                {/* User Coins */}
                <div className="bg-gradient-to-r from-yellow-500/30 to-orange-500/30 border-2 border-yellow-500/50 rounded-2xl p-6 mb-8 text-center backdrop-blur-lg shadow-xl">
                    <div className="text-6xl mb-3 animate-bounce">🪙</div>
                    <div className="text-5xl font-bold text-yellow-300 mb-2">{gameStats?.coins || 0}</div>
                    <div className="text-yellow-100 text-xl font-semibold">Your Coins</div>
                    <button
                        onClick={() => navigate('/game-zone')}
                        className="mt-4 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-bold py-2 px-6 rounded-full transition-all transform hover:scale-105"
                    >
                        🎮 Play Games to Earn More
                    </button>
                </div>

                {/* Success Message */}
                {showSuccess && (
                    <div className="bg-gradient-to-r from-green-500/30 to-emerald-500/30 border-2 border-green-400 rounded-2xl p-6 mb-8 backdrop-blur-lg animate-bounce">
                        <div className="text-center">
                            <div className="text-5xl mb-3">🎉</div>
                            <h3 className="text-3xl font-bold text-white mb-2">Reward Redeemed!</h3>
                            <p className="text-green-100 mb-4">Your discount code:</p>
                            <div className="bg-white/20 rounded-lg p-4 mb-4 flex items-center justify-center gap-3">
                                <code className="text-2xl font-bold text-yellow-300">{discountCode}</code>
                                <button
                                    onClick={copyToClipboard}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all"
                                >
                                    📋 Copy
                                </button>
                            </div>
                            <p className="text-green-200">Use this code at checkout to get your discount!</p>
                        </div>
                    </div>
                )}

                {/* Rewards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rewards.map((reward) => {
                        const canAfford = gameStats && gameStats.coins >= reward.coins;
                        return (
                            <div
                                key={reward.id}
                                className={`bg-white/10 backdrop-blur-xl rounded-3xl overflow-hidden border-2 border-white/30 shadow-2xl transform transition-all hover:scale-105 ${
                                    !canAfford ? 'opacity-50' : ''
                                }`}
                            >
                                <div className={`bg-gradient-to-br ${reward.color} p-8 text-center`}>
                                    <div className="text-7xl mb-4">{reward.icon}</div>
                                    <h3 className="text-3xl font-bold text-white mb-2">{reward.name}</h3>
                                </div>
                                <div className="p-6">
                                    <p className="text-purple-100 mb-4 text-center">{reward.description}</p>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-yellow-300 font-bold text-xl">🪙 {reward.coins} Coins</span>
                                        {!canAfford && (
                                            <span className="text-red-400 text-sm">
                                                Need {reward.coins - (gameStats?.coins || 0)} more
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handleRedeem(reward)}
                                        disabled={!canAfford}
                                        className={`w-full font-bold text-lg py-3 rounded-xl transition-all transform ${
                                            canAfford
                                                ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white hover:scale-105'
                                                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                        }`}
                                    >
                                        {canAfford ? '✨ Redeem Now' : '🔒 Not Enough Coins'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* How it Works */}
                <div className="mt-12 bg-white/10 backdrop-blur-xl rounded-3xl p-8 border-2 border-white/30">
                    <h2 className="text-3xl font-bold text-white mb-6 text-center">How It Works</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="text-5xl mb-3">🎮</div>
                            <h3 className="text-xl font-bold text-white mb-2">1. Play Games</h3>
                            <p className="text-purple-200">Play mini-games in the Game Zone to earn points</p>
                        </div>
                        <div className="text-center">
                            <div className="text-5xl mb-3">🪙</div>
                            <h3 className="text-xl font-bold text-white mb-2">2. Collect Coins</h3>
                            <p className="text-purple-200">100 points = 1 coin. Accumulate coins over time</p>
                        </div>
                        <div className="text-center">
                            <div className="text-5xl mb-3">🎁</div>
                            <h3 className="text-xl font-bold text-white mb-2">3. Redeem Rewards</h3>
                            <p className="text-purple-200">Use coins to get discounts and free shipping</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Rewards;
