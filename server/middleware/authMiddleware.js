const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        
        if (!authHeader) {
            console.error('❌ No Authorization header found');
            return res.status(401).json({ 
                success: false,
                message: 'Please login to continue. No authorization token provided.' 
            });
        }

        const token = authHeader.replace('Bearer ', '');

        if (!token) {
            console.error('❌ No token found in Authorization header');
            return res.status(401).json({ 
                success: false,
                message: 'Please login to continue. Invalid authorization format.' 
            });
        }

        console.log('🔐 Verifying JWT token...');

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('✅ Token verified, user ID:', decoded.id);

        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            console.error('❌ User not found for token:', decoded.id);
            return res.status(401).json({ 
                success: false,
                message: 'User not found. Please login again.' 
            });
        }

        console.log('✅ User authenticated:', user.email);
        req.user = user;
        next();
    } catch (error) {
        console.error('❌ Authentication error:', error.message);
        
        let message = 'Authentication failed. Please login again.';
        if (error.name === 'TokenExpiredError') {
            message = 'Your session has expired. Please login again.';
        } else if (error.name === 'JsonWebTokenError') {
            message = 'Invalid token. Please login again.';
        }
        
        return res.status(401).json({ 
            success: false,
            message 
        });
    }
};

// Admin middleware
const admin = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'seller')) {
        next();
    } else {
        console.error('❌ Admin access denied for user:', req.user?.email);
        res.status(403).json({ 
            success: false,
            message: 'Access denied. Admin privileges required.' 
        });
    }
};

module.exports = { protect, admin };
