const User = require('../models/User');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const { OAuth2Client } = require('google-auth-library');
const { sendOTPEmail } = require('../utils/emailService');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Google Sign-In (for OAuth redirect flow)
exports.googleSignIn = (req, res) => {
    const user = req.user;
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({ token, user });
};

// Verify Google Token (for One Tap sign-in)
exports.verifyGoogleToken = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            console.error('❌ No credential provided in request');
            return res.status(400).json({
                success: false,
                message: 'No credential provided'
            });
        }

        console.log('🔐 Verifying Google token...');
        console.log('Client ID:', process.env.GOOGLE_CLIENT_ID ? 'Present' : 'Missing');

        // Verify the Google token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { sub: googleId, email, name, picture } = payload;

        console.log('✅ Google token verified successfully');
        console.log('User data from Google:', { googleId, email, name });

        // Check if user exists by email or googleId
        let user = await User.findOne({ $or: [{ email }, { googleId }] });

        if (!user) {
            console.log('👤 Creating new user from Google account...');
            // Create new user with proper bcrypt password
            const bcrypt = require('bcryptjs');
            const randomPassword = Math.random().toString(36).slice(-12);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);
            
            user = await User.create({
                name: name || email.split('@')[0],
                email,
                googleId,
                avatar: picture || '',
                password: hashedPassword,
                role: 'customer'
            });
            console.log('✅ New user created successfully:', user._id);
        } else if (!user.googleId) {
            console.log('🔗 Linking Google account to existing user...');
            // Link Google account to existing user
            user.googleId = googleId;
            if (picture) user.avatar = picture;
            if (name && !user.name) user.name = name;
            await user.save();
            console.log('✅ Google account linked successfully');
        } else {
            console.log('✅ Existing Google user found:', user._id);
            // Update avatar if changed
            if (picture && picture !== user.avatar) {
                user.avatar = picture;
                await user.save();
            }
        }

        // Generate JWT token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        console.log('🎟️ JWT token generated for user:', user._id);

        const responseData = {
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || 'customer',
                avatar: user.avatar || ''
            }
        };

        console.log('📤 Sending successful response');
        res.status(200).json(responseData);
    } catch (error) {
        console.error('❌ Google sign-in error:', error.message);
        console.error('Error stack:', error.stack);
        res.status(401).json({
            success: false,
            message: error.message || 'Failed to authenticate with Google. Please try again.'
        });
    }
};

// Register User
exports.register = async (req, res) => {
    const { email, password, name } = req.body;

    try {
        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Create new user
        const newUser = new User({ 
            email, 
            password,
            name: name || email.split('@')[0] // Use email prefix as default name
        });
        await newUser.save();

        // Generate token
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
        // Return success response
        res.status(201).json({ 
            success: true,
            token, 
            user: {
                id: newUser._id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// Login User
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Generate token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
        // Return success response
        res.status(200).json({ 
            success: true,
            token, 
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// Logout User
exports.logout = (req, res) => {
    req.logout();
    res.status(200).json({ message: 'Logged out successfully' });
};

// Forgot Password - Send Reset Code
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'No account found with this email' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Save OTP and expiry (15 minutes)
        user.resetPasswordCode = otp;
        user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
        await user.save();

        // Send OTP via email
        try {
            const emailResult = await sendOTPEmail(email, otp, user.name || 'User');
            console.log(`✅ OTP sent to ${email}: ${otp}`);
            
            // Check if email was simulated (console mode)
            if (emailResult && emailResult.simulated) {
                console.log(`\n📧 ========== OTP CODE ==========`);
                console.log(`Email: ${email}`);
                console.log(`OTP: ${otp}`);
                console.log(`Valid for: 15 minutes`);
                console.log(`====================================\n`);
                
                return res.status(200).json({ 
                    success: true,
                    message: 'OTP generated successfully. Check server console for OTP code.',
                    otp: process.env.NODE_ENV === 'development' ? otp : undefined
                });
            }
            
            // Real email sent
            res.status(200).json({ 
                success: true,
                message: 'OTP sent to your email successfully. Please check your inbox.',
            });
        } catch (emailError) {
            console.error('❌ Email sending failed:', emailError);
            console.log(`\n📧 ========== OTP CODE (Fallback) ==========`);
            console.log(`Email: ${email}`);
            console.log(`OTP: ${otp}`);
            console.log(`Valid for: 15 minutes`);
            console.log(`============================================\n`);
            
            // Still return success with OTP in console
            res.status(200).json({ 
                success: true,
                message: 'OTP generated. Check server console for OTP code.',
                otp: process.env.NODE_ENV === 'development' ? otp : undefined
            });
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

// Verify Reset Code
exports.verifyResetCode = async (req, res) => {
    const { email, resetCode } = req.body;

    try {
        if (!email || !resetCode) {
            return res.status(400).json({ message: 'Email and reset code are required' });
        }

        const user = await User.findOne({ 
            email,
            resetPasswordCode: resetCode,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset code' });
        }

        res.status(200).json({ 
            success: true,
            message: 'Reset code verified successfully'
        });
    } catch (error) {
        console.error('Verify reset code error:', error);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

// Reset Password
exports.resetPassword = async (req, res) => {
    const { email, resetCode, newPassword } = req.body;

    try {
        if (!email || !resetCode || !newPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const user = await User.findOne({ 
            email,
            resetPasswordCode: resetCode,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset code' });
        }

        // Update password
        user.password = newPassword;
        user.resetPasswordCode = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.status(200).json({ 
            success: true,
            message: 'Password reset successfully'
        });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
};