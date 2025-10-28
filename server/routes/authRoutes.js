const express = require('express');
const passport = require('passport');
const { register, login, googleSignIn, verifyGoogleToken, forgotPassword, verifyResetCode, resetPassword } = require('../controllers/authController');

const router = express.Router();

// Register route
router.post('/register', register);

// Login route
router.post('/login', login);

// Google Sign-In route (for OAuth redirect flow)
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Google callback route (for OAuth redirect flow)
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/login' }), googleSignIn);

// Google Token Verification route (for One Tap sign-in)
router.post('/google', verifyGoogleToken);

// Forgot Password routes
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-code', verifyResetCode);
router.post('/reset-password', resetPassword);

module.exports = router;