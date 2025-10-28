const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const GameStats = require('../models/GameStats');
const DiscountCode = require('../models/DiscountCode');

// Get user's game stats
router.get('/stats', protect, async (req, res) => {
    try {
        const userId = req.user._id;
        
        let stats = await GameStats.findOne({ userId });
        
        if (!stats) {
            // Create new stats if doesn't exist
            stats = await GameStats.create({ userId });
        }
        
        res.json(stats);
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Error fetching game stats' });
    }
});

// Update user's game stats (after completing a game)
router.post('/stats', protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const { points, gameType } = req.body;
        
        let stats = await GameStats.findOne({ userId });
        
        if (!stats) {
            stats = await GameStats.create({ userId });
        }
        
        // Update stats
        stats.totalPoints += points;
        stats.xp += points;
        stats.gamesPlayed += 1;
        
        // Convert points to coins (100 points = 1 coin)
        const coinsEarned = Math.floor(points / 100);
        stats.coins += coinsEarned;
        
        // Level up logic (every 1000 XP = 1 level)
        stats.level = Math.floor(stats.xp / 1000) + 1;
        
        // Update daily streak
        const today = new Date().toDateString();
        const lastPlayed = stats.lastPlayed ? new Date(stats.lastPlayed).toDateString() : null;
        
        if (lastPlayed !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (lastPlayed === yesterday) {
                stats.dailyStreak += 1;
            } else if (lastPlayed !== today) {
                stats.dailyStreak = 1;
            }
        }
        
        stats.lastPlayed = new Date();
        
        await stats.save();
        
        res.json({ 
            message: 'Stats updated successfully',
            stats,
            coinsEarned
        });
    } catch (error) {
        console.error('Update stats error:', error);
        res.status(500).json({ message: 'Error updating game stats' });
    }
});

// Redeem coins for discount
router.post('/redeem', protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const { coinsToRedeem, discountType } = req.body;
        
        let stats = await GameStats.findOne({ userId });
        
        if (!stats || stats.coins < coinsToRedeem) {
            return res.status(400).json({ message: 'Insufficient coins' });
        }
        
        // Calculate discount (1 coin = ₹1 discount or based on type)
        let discountValue = 0;
        let discountLabel = '';
        
        if (discountType === 'flat') {
            // Flat discount: 1 coin = ₹1 off
            discountValue = coinsToRedeem;
            discountLabel = `₹${discountValue} OFF`;
        } else if (discountType === 'percentage') {
            // Percentage discount: 10 coins = 1% off (max 50%)
            discountValue = Math.min(Math.floor(coinsToRedeem / 10), 50);
            discountLabel = `${discountValue}% OFF`;
        } else if (discountType === 'shipping') {
            // Free shipping - special handling
            discountValue = 0; // No monetary discount, just free shipping flag
            discountLabel = 'FREE SHIPPING';
        }
        
        // Deduct coins FIRST before creating discount code
        stats.coins -= coinsToRedeem;
        await stats.save();
        
        // Generate and save discount code
        const discountCode = `GAME${Date.now()}`;
        
        const newDiscount = await DiscountCode.create({
            userId,
            code: discountCode,
            discountType,
            discountValue,
            discountLabel,
            coinsRedeemed: coinsToRedeem
        });
        
        console.log(`✅ Discount code created: ${discountCode} for user ${userId}`);
        
        res.json({
            message: 'Coins redeemed successfully',
            discountCode,
            discount: discountValue,
            discountLabel,
            discountType,
            coinsRedeemed: coinsToRedeem,
            remainingCoins: stats.coins
        });
    } catch (error) {
        console.error('Redeem coins error:', error);
        res.status(500).json({ message: 'Error redeeming coins' });
    }
});

// Apply discount code at checkout
router.post('/apply-discount', protect, async (req, res) => {
    try {
        const userId = req.user._id;
        const { discountCode, orderTotal } = req.body;
        
        // Find discount code
        const discount = await DiscountCode.findOne({ 
            code: discountCode,
            userId,
            isUsed: false,
            expiresAt: { $gt: new Date() }
        });
        
        if (!discount) {
            return res.status(400).json({ message: 'Invalid or expired discount code' });
        }
        
        let finalTotal = orderTotal;
        let discountAmount = 0;
        
        if (discount.discountType === 'flat') {
            discountAmount = discount.discountValue;
            finalTotal = Math.max(0, orderTotal - discountAmount);
        } else if (discount.discountType === 'percentage') {
            discountAmount = (orderTotal * discount.discountValue) / 100;
            finalTotal = orderTotal - discountAmount;
        } else if (discount.discountType === 'shipping') {
            // Free shipping handled separately
            discountAmount = 0;
        }
        
        res.json({
            message: 'Discount applied successfully',
            originalTotal: orderTotal,
            discountAmount,
            finalTotal,
            discountLabel: discount.discountLabel,
            freeShipping: discount.discountType === 'shipping'
        });
    } catch (error) {
        console.error('Apply discount error:', error);
        res.status(500).json({ message: 'Error applying discount' });
    }
});

// Mark discount as used
router.post('/use-discount', protect, async (req, res) => {
    try {
        const { discountCode } = req.body;
        const userId = req.user._id;
        
        const discount = await DiscountCode.findOne({ 
            code: discountCode,
            userId,
            isUsed: false
        });
        
        if (!discount) {
            return res.status(400).json({ message: 'Discount code not found' });
        }
        
        discount.isUsed = true;
        discount.usedAt = new Date();
        await discount.save();
        
        res.json({ message: 'Discount marked as used' });
    } catch (error) {
        console.error('Use discount error:', error);
        res.status(500).json({ message: 'Error using discount' });
    }
});

// Get user's discount codes
router.get('/my-discounts', protect, async (req, res) => {
    try {
        const userId = req.user._id;
        
        const discounts = await DiscountCode.find({ userId })
            .sort({ createdAt: -1 })
            .limit(20);
        
        res.json(discounts);
    } catch (error) {
        console.error('Get discounts error:', error);
        res.status(500).json({ message: 'Error fetching discounts' });
    }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
    try {
        const leaderboard = Array.from(userGameStats.entries())
            .map(([userId, stats]) => ({
                userId,
                totalPoints: stats.totalPoints,
                level: stats.level,
                gamesPlayed: stats.gamesPlayed
            }))
            .sort((a, b) => b.totalPoints - a.totalPoints)
            .slice(0, 10);
        
        res.json(leaderboard);
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ message: 'Error fetching leaderboard' });
    }
});

module.exports = router;
