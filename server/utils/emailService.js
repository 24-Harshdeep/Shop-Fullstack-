const nodemailer = require('nodemailer');

// Create a transporter for sending emails
const createTransporter = () => {
    // Check if email credentials are configured properly (not placeholders)
    if (!process.env.EMAIL_USER || 
        !process.env.EMAIL_PASSWORD || 
        process.env.EMAIL_USER === 'your-email@gmail.com' ||
        process.env.EMAIL_PASSWORD === 'your-app-password-here') {
        console.warn('⚠️ Email credentials not configured. Emails will be simulated.');
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
    });
};

// Function to send OTP email for password reset
const sendOTPEmail = async (to, otp, name = 'User') => {
    const transporter = createTransporter();
    
    // If no transporter (email not configured), simulate sending
    if (!transporter) {
        console.log(`\n📧 ========== SIMULATED EMAIL ==========`);
        console.log(`To: ${to}`);
        console.log(`Subject: Password Reset OTP`);
        console.log(`\nHi ${name},\n`);
        console.log(`Your OTP for password reset is: ${otp}`);
        console.log(`This OTP is valid for 15 minutes.`);
        console.log(`If you didn't request this, please ignore this email.`);
        console.log(`\nBest regards,`);
        console.log(`ShopHub Team`);
        console.log(`========================================\n`);
        return { success: true, simulated: true };
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || `"ShopHub" <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Password Reset OTP - ShopHub',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .otp-box { background: white; border: 2px solid #667eea; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; }
                    .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
                    .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔐 Password Reset Request</h1>
                    </div>
                    <div class="content">
                        <p>Hi <strong>${name}</strong>,</p>
                        <p>We received a request to reset your password. Use the OTP below to complete the process:</p>
                        
                        <div class="otp-box">
                            <p style="margin: 0; color: #666; font-size: 14px;">Your OTP Code</p>
                            <div class="otp-code">${otp}</div>
                            <p style="margin: 10px 0 0 0; color: #666; font-size: 12px;">Valid for 15 minutes</p>
                        </div>
                        
                        <div class="warning">
                            <strong>⚠️ Security Notice:</strong> If you didn't request this password reset, please ignore this email and ensure your account is secure.
                        </div>
                        
                        <p>Best regards,<br><strong>ShopHub Team</strong></p>
                    </div>
                    <div class="footer">
                        <p>This is an automated email. Please do not reply.</p>
                        <p>&copy; 2025 ShopHub. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `Hi ${name},\n\nYour OTP for password reset is: ${otp}\n\nThis OTP is valid for 15 minutes.\n\nIf you didn't request this, please ignore this email.\n\nBest regards,\nShopHub Team`,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ OTP email sent to ${to}: ${info.messageId}`);
        
        // If using Ethereal (test email), show preview URL
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            console.log(`\n📧 ========== EMAIL PREVIEW ==========`);
            console.log(`View email at: ${previewUrl}`);
            console.log(`OTP Code: ${otp}`);
            console.log(`====================================\n`);
        }
        
        return { success: true, messageId: info.messageId, previewUrl };
    } catch (error) {
        console.error('❌ Error sending OTP email:', error);
        throw error;
    }
};

// Function to send a welcome email
const sendWelcomeEmail = async (to, name) => {
    const transporter = createTransporter();
    
    if (!transporter) {
        console.log(`📧 Welcome email simulated for ${to}`);
        return { success: true, simulated: true };
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || `"ShopHub" <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Welcome to ShopHub!',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                    <h1>Welcome to ShopHub! 🎉</h1>
                </div>
                <div style="padding: 30px; background: #f9f9f9;">
                    <p>Hi <strong>${name}</strong>,</p>
                    <p>Thank you for signing up! We're excited to have you on board.</p>
                    <p>Start exploring our amazing products and enjoy shopping!</p>
                    <p>Best regards,<br><strong>ShopHub Team</strong></p>
                </div>
            </div>
        `,
        text: `Hi ${name},\n\nThank you for signing up! We're excited to have you on board.\n\nBest regards,\nShopHub Team`,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending welcome email:', error);
        throw error;
    }
};

// Function to send order confirmation email
const sendOrderConfirmationEmail = async (to, orderDetails) => {
    const transporter = createTransporter();
    
    if (!transporter) {
        console.log(`📧 Order confirmation email simulated for ${to}`);
        return { success: true, simulated: true };
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM || `"ShopHub" <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Order Confirmation - ShopHub',
        text: `Thank you for your order!\n\nOrder Details:\n${orderDetails}\n\nBest regards,\nShopHub Team`,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending order confirmation email:', error);
        throw error;
    }
};

module.exports = {
    sendOTPEmail,
    sendWelcomeEmail,
    sendOrderConfirmationEmail,
};