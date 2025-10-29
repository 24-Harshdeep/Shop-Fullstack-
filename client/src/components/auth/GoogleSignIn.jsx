import React, { useState, useEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/api';
import { useSettings } from '../../context/SettingsContext';

const GoogleSignIn = () => {
    const { googleSignIn } = useAuth();
    const { theme } = useSettings();
    const navigate = useNavigate();
    const [clientId, setClientId] = useState('');

    useEffect(() => {
        const id = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        console.log('🔑 Google Client ID loaded:', id ? 'Present' : 'Missing');
        console.log('🔑 Client ID value:', id?.substring(0, 20) + '...');
        setClientId(id);
    }, []);

    const handleSuccess = async (credentialResponse) => {
        try {
            console.log('🔐 Google credential received, verifying with backend...');
        
            const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ credential: credentialResponse.credential }),
            });

            const data = await response.json();
            console.log('📦 Backend response:', data);

            if (response.ok && data.success && data.token && data.user) {
                console.log('✅ Backend verification successful');
                
                               await googleSignIn(data.token, data.user);
                
                console.log('✅ Google Sign-In successful!');
                console.log('User logged in:', data.user.email);
                
                alert(`Welcome, ${data.user.name || data.user.email}! You are now logged in.`);

                if (data.user.role === 'admin') {
                    navigate('/admin', { replace: true });
                } else if (data.user.role === 'seller') {
                    navigate('/seller-dashboard', { replace: true });
                } else {
                    navigate('/', { replace: true });
                }
            } else {
                console.error('❌ Sign-in failed:', data);
                alert(data.message || 'Sign-in failed. Please try again.');
            }
        } catch (err) {
            console.error('❌ Google login error:', err);
            alert('An error occurred during sign-in. Please check your internet connection and try again.');
        }
    };

    const handleError = (error) => {
        console.error('❌ Google Login Failed');
        console.error('Error details:', error);
        
        // Provide more specific error messages
        if (error?.error === 'popup_closed_by_user') {
            console.log('ℹ️ User closed the popup');
            // Don't show alert for this - user intentionally closed it
            return;
        }
        
        if (error?.error === 'access_denied') {
            alert('❌ Access Denied: Please check if your email is added as a test user in Google Cloud Console.\n\nOr try again in an incognito window.');
        } else {
            alert('❌ Google Sign-In failed. Please try again or contact support.');
        }
    };

    // Show loading state if client ID not loaded yet
    if (!clientId) {
        return (
            <div className="w-full p-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-center">
                <p className="text-gray-600 dark:text-gray-300">Loading Google Sign-In...</p>
            </div>
        );
    }

    return (
        <div className="google-signin-wrapper w-full">
            <style>{`
                .google-signin-wrapper > div {
                    width: 100% !important;
                }
                .google-signin-wrapper iframe {
                    width: 100% !important;
                }
            `}</style>
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={handleError}
                useOneTap={false}
                auto_select={false}
                theme={theme === 'dark' ? 'filled_black' : 'filled_blue'}
                size="large"
                width="100%"
                text="signin_with"
                shape="rectangular"
                logo_alignment="left"
            />
        </div>
    );
};

export default GoogleSignIn;