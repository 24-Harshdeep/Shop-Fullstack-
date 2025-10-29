import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import BubbleShooter from '../components/games/BubbleShooter';
import Match3Puzzle from '../components/games/Match3Puzzle';
import MemoryCardGame from '../components/games/MemoryCardGame';
import QuickTapGame from '../components/games/QuickTapGame';
import MiniQuizGame from '../components/games/MiniQuizGame';
import SpinTheWheel from '../components/games/SpinTheWheel';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const GameZone = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeGame, setActiveGame] = useState(null);
    const [                     gameStats, setGameStats] = useState({
        totalPoints: 0,
        coins: 0,
        dailyStreak: 0,
        level: 1,
        xp: 0
    });
    const [showRedeemModal, setShowRedeemModal] = useState(false);
    const [redeemSuccess, setRedeemSuccess] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);

    // Load game stats from localStorage and backend
    useEffect(() => {
        loadGameStats();
    }, [user]);

    const loadGameStats = async () => {
        setStatsLoading(true);
        // If user is logged in, fetch from backend first (authoritative source)
        if (user) {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${API_BASE_URL}/api/games/stats`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data) {
                    const backendStats = {
                        ...response.data,
                        coins: Number(response.data.coins) || 0,
                        totalPoints: Number(response.data.totalPoints) || 0,
                        level: Number(response.data.level) || 1,
                        xp: Number(response.data.xp) || 0,
                        dailyStreak: Number(response.data.dailyStreak) || 0
                    };
                    console.log('=== LOADED STATS FROM BACKEND ===');
                    console.log('Raw response:', response.data);
                    console.log('Normalized stats:', backendStats);
                    console.log('Coins type:', typeof backendStats.coins);
                    console.log('================================');
                    setGameStats(backendStats);
                    // Update localStorage to match backend
                    localStorage.setItem('gameStats', JSON.stringify(backendStats));
                    setStatsLoading(false);
                    return; // Exit early, backend is the source of truth
                }
            } catch (error) {
                console.error('Error loading stats from backend:', error);
            }
        }
        
        // Fallback to localStorage only if not logged in or backend fails
        const savedStats = localStorage.getItem('gameStats');
        if (savedStats) {
            const parsedStats = JSON.parse(savedStats);
            // Ensure all numeric fields are actually numbers
            const normalizedStats = {
                ...parsedStats,
                coins: Number(parsedStats.coins) || 0,
                totalPoints: Number(parsedStats.totalPoints) || 0,
                level: Number(parsedStats.level) || 1,
                xp: Number(parsedStats.xp) || 0,
                dailyStreak: Number(parsedStats.dailyStreak) || 0
            };
            setGameStats(normalizedStats);
        }
        setStatsLoading(false);
    };

    // Save game stats to localStorage
    const saveGameStats = (newStats) => {
        localStorage.setItem('gameStats', JSON.stringify(newStats));
        setGameStats(newStats);
    };

    // Convert game points to coins (100 points = 1 coin)
    const convertPointsToCoins = (points) => {
        const coins = Math.floor(points / 100);
        const remainingPoints = points % 100;
        return { coins, remainingPoints };
    };

    // Handle game completion
    const handleGameComplete = async (earnedPoints) => {
        const { coins: newCoins, remainingPoints } = convertPointsToCoins(gameStats.totalPoints + earnedPoints);
        const totalCoins = gameStats.coins + newCoins;
        const newXP = gameStats.xp + earnedPoints;
        const newLevel = Math.floor(newXP / 1000) + 1;

        const updatedStats = {
            ...gameStats,
            totalPoints: remainingPoints,
            coins: totalCoins,
            xp: newXP,
            level: newLevel
        };

        saveGameStats(updatedStats);

        // Sync with backend if user is logged in
        if (user) {
            try {
                const token = localStorage.getItem('token');
                await axios.post(`${API_BASE_URL}/api/games/stats`, 
                    { points: earnedPoints, gameType: activeGame },
                    { headers: { Authorization: `Bearer ${token}` }}
                );
            } catch (error) {
                console.error('Error syncing stats with backend:', error);
            }
        }

        setActiveGame(null);
    };

    // Redeem coins for discount
    const handleRedeem = async (rewardType) => {
        let coinsNeeded = 0;
        let discountType = '';

        switch (rewardType) {
            case 'flat50':
                coinsNeeded = 50;
                discountType = 'flat';
                break;
            case 'flat100':
                coinsNeeded = 100;
                discountType = 'flat';
                break;
            case 'shipping':
                coinsNeeded = 50;
                discountType = 'shipping';
                break;
            default:
                return;
        }

        const currentCoins = Number(gameStats.coins);
        console.log('=== REDEEM DEBUG ===');
        console.log('Reward Type:', rewardType);
        console.log('Coins Needed:', coinsNeeded, typeof coinsNeeded);
        console.log('Current Coins:', currentCoins, typeof currentCoins);
        console.log('Raw gameStats.coins:', gameStats.coins, typeof gameStats.coins);
        console.log('Comparison result (coins < needed):', currentCoins < coinsNeeded);
        console.log('Full gameStats:', gameStats);
        console.log('===================');

        if (currentCoins < coinsNeeded) {
            alert(`Insufficient coins! You need ${coinsNeeded} coins but only have ${currentCoins}`);
            return;
        }

        // Call backend to redeem coins
        if (user) {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.post(
                    `${API_BASE_URL}/api/games/redeem`,
                    {
                        coinsToRedeem: coinsNeeded,
                        discountType: discountType
                    },
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                // Update local stats with remaining coins from backend
                const updatedStats = {
                    ...gameStats,
                    coins: response.data.remainingCoins
                };
                saveGameStats(updatedStats);

                // Show success with the code from backend
                setRedeemSuccess({ 
                    code: response.data.discountCode, 
                    label: response.data.discountLabel 
                });
                setShowRedeemModal(false);

                // Auto-hide after 10 seconds
                setTimeout(() => setRedeemSuccess(null), 10000);

                alert(`✅ Successfully redeemed! Your discount code: ${response.data.discountCode}`);
            } catch (error) {
                console.error('Error redeeming coins:', error);
                alert(error.response?.data?.message || 'Failed to redeem coins. Please try again.');
            }
        } else {
            alert('Please login to redeem coins');
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert('Discount code copied to clipboard!');
    };

    const games = [
        {
            id: 'spin-wheel',
            name: 'Spin The Wheel',
            icon: '🎡',
            description: 'Daily spin for amazing rewards!',
            color: 'from-yellow-500 to-orange-500',
            component: SpinTheWheel,
            featured: true
        },
        {
            id: 'bubble-shooter',
            name: 'Bubble Shooter',
            icon: '🎯',
            description: 'Pop bubbles to score points!',
            color: 'from-blue-500 to-purple-500',
            component: BubbleShooter
        },
        {
            id: 'match3',
            name: 'Match-3 Puzzle',
            icon: '💎',
            description: 'Match 3 or more gems!',
            color: 'from-pink-500 to-red-500',
            component: Match3Puzzle
        },
        {
            id: 'memory',
            name: 'Memory Cards',
            icon: '🃏',
            description: 'Find matching pairs!',
            color: 'from-green-500 to-teal-500',
            component: MemoryCardGame
        },
        {
            id: 'quick-tap',
            name: 'Quick Tap',
            icon: '⚡',
            description: 'Test your reaction speed!',
            color: 'from-yellow-500 to-orange-500',
            component: QuickTapGame
        },
        {
            id: 'quiz',
            name: 'Mini Quiz',
            icon: '🧠',
            description: 'Answer trivia questions!',
            color: 'from-indigo-500 to-blue-500',
            component: MiniQuizGame
        }
    ];

    // Render active game
    if (activeGame) {
        const game = games.find(g => g.id === activeGame);
        const GameComponent = game.component;
        return (
            <GameComponent
                onComplete={handleGameComplete}
                onExit={() => setActiveGame(null)}
            />
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8 px-4 relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-blob top-0 -left-48"></div>
                <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-blob animation-delay-2000 top-0 -right-48"></div>
                <div className="absolute w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-blob animation-delay-4000 -bottom-48 left-1/2"></div>
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="text-center mb-8 animate-fade-in">
                    <h1 className="text-6xl font-bold text-white mb-2 flex items-center justify-center gap-3 drop-shadow-2xl">
                        <span className="animate-bounce">🎮</span>
                        Game Zone
                        <span className="animate-bounce animation-delay-1000">🎯</span>
                    </h1>
                    <p className="text-purple-200 dark:text-gray-400 text-xl font-semibold">Play games, earn coins, get rewards!</p>
                </div>

                {/* Stats Dashboard */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
                    <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-lg rounded-2xl p-6 text-center border-2 border-yellow-500/50 shadow-2xl transform hover:scale-105 transition-all">
                        <div className="text-5xl mb-2 animate-bounce">🪙</div>
                        <div className="text-4xl font-bold text-yellow-300 drop-shadow-lg">{gameStats.coins}</div>
                        <div className="text-sm text-yellow-100 font-semibold">Coins</div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-6 text-center border-2 border-purple-500/50 shadow-2xl transform hover:scale-105 transition-all">
                        <div className="text-5xl mb-2 animate-pulse">⭐</div>
                        <div className="text-4xl font-bold text-white drop-shadow-lg">{gameStats.totalPoints}</div>
                        <div className="text-sm text-purple-100 font-semibold">Points</div>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-lg rounded-2xl p-6 text-center border-2 border-orange-500/50 shadow-2xl transform hover:scale-105 transition-all">
                        <div className="text-5xl mb-2 animate-bounce animation-delay-500">🔥</div>
                        <div className="text-4xl font-bold text-orange-300 drop-shadow-lg">{gameStats.dailyStreak}</div>
                        <div className="text-sm text-orange-100 font-semibold">Day Streak</div>
                    </div>
                    <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-lg rounded-2xl p-6 text-center border-2 border-blue-500/50 shadow-2xl transform hover:scale-105 transition-all">
                        <div className="text-5xl mb-2 animate-pulse animation-delay-1000">🏆</div>
                        <div className="text-4xl font-bold text-blue-300 drop-shadow-lg">Level {gameStats.level}</div>
                        <div className="text-sm text-blue-100 font-semibold">{gameStats.xp} XP</div>
                    </div>
                </div>

                {/* Coin Conversion Info */}
                <div className="bg-gradient-to-r from-yellow-500/30 to-orange-500/30 border-2 border-yellow-500/50 rounded-2xl p-4 mb-8 text-center backdrop-blur-lg shadow-xl animate-pulse-slow">
                    <p className="text-white text-xl font-bold drop-shadow-lg mb-3">
                        💡 <span className="text-yellow-300">100 Points = 1 Coin</span> | Use coins for discounts, free shipping, and exclusive deals!
                    </p>
                    <button
                        onClick={() => setShowRedeemModal(true)}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 shadow-lg"
                    >
                        🎁 Redeem Your Coins ({gameStats.coins} available)
                    </button>
                </div>

                {/* Featured Game - Spin the Wheel */}
                {games.filter(g => g.featured).map((game) => (
                    <div
                        key={game.id}
                        className="mb-8 bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-red-500/20 backdrop-blur-xl rounded-3xl overflow-hidden border-4 border-yellow-500/50 shadow-2xl cursor-pointer group transform hover:scale-[1.02] transition-all animate-slide-up"
                        onClick={() => setActiveGame(game.id)}
                    >
                        <div className={`bg-gradient-to-br ${game.color} p-12 text-center relative overflow-hidden`}>
                            <div className="absolute inset-0 bg-black/20"></div>
                            <div className="relative z-10">
                                <div className="text-9xl mb-4 group-hover:scale-110 transition-transform animate-spin-slow">
                                    {game.icon}
                                </div>
                                <h3 className="text-5xl font-bold text-white mb-3 drop-shadow-2xl">{game.name}</h3>
                                <p className="text-2xl text-white/90 mb-4 drop-shadow-lg">{game.description}</p>
                                <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-8 py-3 border-2 border-white/50">
                                    <span className="text-white font-bold text-xl">🎁 DAILY REWARD 🎁</span>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 bg-gradient-to-r from-yellow-600/50 to-orange-600/50">
                            <button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-2xl py-4 rounded-xl transition-all transform hover:scale-105 shadow-2xl">
                                🎯 SPIN NOW - FREE DAILY REWARD!
                            </button>
                        </div>
                    </div>
                ))}

                {/* Games Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-slide-up animation-delay-500">
                    {games.filter(g => !g.featured).map((game) => (
                        <div
                            key={game.id}
                            className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-xl rounded-3xl overflow-hidden border-2 border-white/30 hover:border-white/60 transition-all hover:scale-105 cursor-pointer group shadow-2xl"
                            onClick={() => setActiveGame(game.id)}
                        >
                            <div className={`bg-gradient-to-br ${game.color} p-10 text-center relative overflow-hidden`}>
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                                <div className="relative z-10">
                                    <div className="text-8xl mb-4 group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">
                                        {game.icon}
                                    </div>
                                    <h3 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">{game.name}</h3>
                                </div>
                            </div>
                            <div className="p-6 bg-gradient-to-b from-transparent to-black/20">
                                <p className="text-purple-100 dark:text-gray-300 mb-4 text-center text-lg">{game.description}</p>
                                <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-lg py-3 rounded-xl transition-all transform hover:scale-105 shadow-lg">
                                    Play Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Rewards Section */}
                                {/* Rewards Section */}
                <div className="bg-white/10 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                    <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                        🎁 Redeem Your Coins
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-6">
                            <div className="text-4xl mb-3">💰</div>
                            <h3 className="text-xl font-bold text-white mb-2">50 Coins</h3>
                            <p className="text-green-200 mb-4">₹50 OFF on any order</p>
                            <button 
                                onClick={() => handleRedeem('flat50')}
                                disabled={gameStats.coins < 50}
                                className={`w-full font-semibold py-2 rounded-lg transition-all ${
                                    gameStats.coins >= 50 
                                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                }`}
                            >
                                {gameStats.coins >= 50 ? 'Redeem' : 'Need more coins'}
                            </button>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl p-6">
                            <div className="text-4xl mb-3">🚚</div>
                            <h3 className="text-xl font-bold text-white mb-2">50 Coins</h3>
                            <p className="text-blue-200 mb-4">Free shipping on next order</p>
                            <button 
                                onClick={() => handleRedeem('shipping')}
                                disabled={gameStats.coins < 50}
                                className={`w-full font-semibold py-2 rounded-lg transition-all ${
                                    gameStats.coins >= 50 
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                }`}
                            >
                                {gameStats.coins >= 50 ? 'Redeem' : 'Need more coins'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Redeem Modal */}
                {showRedeemModal && (
                    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowRedeemModal(false)}>
                        <div className="bg-gradient-to-br from-purple-900 to-blue-900 rounded-3xl p-8 max-w-md w-full border-2 border-white/30 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                            <div className="text-center mb-6">
                                <div className="text-6xl mb-4">🎁</div>
                                <h3 className="text-3xl font-bold text-white mb-2">Choose Your Reward</h3>
                                <p className="text-purple-200">You have {gameStats.coins} coins</p>
                            </div>

                            <div className="space-y-4">
                                <button
                                    onClick={() => handleRedeem('flat50')}
                                    disabled={gameStats.coins < 50}
                                    className={`w-full p-4 rounded-xl font-bold text-lg transition-all ${
                                        gameStats.coins >= 50
                                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    💰 ₹50 OFF - 50 coins
                                </button>

                                <button
                                    onClick={() => handleRedeem('shipping')}
                                    disabled={gameStats.coins < 50}
                                    className={`w-full p-4 rounded-xl font-bold text-lg transition-all ${
                                        gameStats.coins >= 50
                                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white'
                                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    🚚 FREE SHIPPING - 50 coins
                                </button>
                            </div>

                            <button
                                onClick={() => setShowRedeemModal(false)}
                                className="mt-6 w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Success Message */}
                {redeemSuccess && (
                    <div className="fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6 rounded-2xl shadow-2xl z-50 max-w-md animate-bounce border-2 border-white/30">
                        <div className="flex items-start gap-4">
                            <div className="text-4xl">🎉</div>
                            <div className="flex-1">
                                <h4 className="font-bold text-xl mb-2">Reward Redeemed!</h4>
                                <p className="mb-2">{redeemSuccess.label}</p>
                                <div className="bg-white/20 rounded-lg p-3 mb-2 flex items-center justify-between">
                                    <code className="text-lg font-bold">{redeemSuccess.code}</code>
                                    <button
                                        onClick={() => copyToClipboard(redeemSuccess.code)}
                                        className="bg-green-700 hover:bg-green-800 px-3 py-1 rounded text-sm"
                                    >
                                        📋 Copy
                                    </button>
                                </div>
                                <p className="text-sm text-green-100">Use this code at checkout!</p>
                            </div>
                            <button
                                onClick={() => setRedeemSuccess(null)}
                                className="text-white hover:text-red-300 text-2xl"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {/* Back Button */}
                <div className="text-center mt-8">
                    <button
                        onClick={() => navigate('/')}
                        className="bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-8 rounded-lg border border-white/20 transition-all"
                    >
                        ← Back to Shop
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GameZone;
