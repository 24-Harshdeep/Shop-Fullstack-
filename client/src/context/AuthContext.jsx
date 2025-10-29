import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import API_BASE_URL from '../config/api';

export const AuthContext = createContext();

// Custom hook to use the Auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for token in localStorage on mount
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Error parsing stored user:', error);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/login`, credentials);
            const { token, user: userData } = response.data;
            
            // Save to localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            
            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            setUser(userData);
            return response.data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await axios.post(`${API_BASE_URL}/api/auth/logout`);
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear localStorage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // Clear axios default header
            delete axios.defaults.headers.common['Authorization'];
            
            setUser(null);
        }
    };

    const googleSignIn = async (token, userData) => {
        try {
            console.log('🔐 Processing Google sign-in in AuthContext...');
            console.log('Received token:', token ? 'Yes' : 'No');
            console.log('Received userData:', userData ? 'Yes' : 'No');
            
            // If we already have userData from backend, use it directly
            if (userData && token) {
                console.log('✅ Using provided user data');
                
                // Save to localStorage
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(userData));
                
                // Set axios default header
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                
                // Update user state
                setUser(userData);
                
                console.log('✅ User state updated:', userData.email);
                console.log('✅ Token saved to localStorage');
                
                return { token, user: userData };
            }
            
            // Otherwise make API call (fallback, shouldn't normally happen)
            console.log('⚠️ No userData provided, making API call...');
            const response = await axios.post(`${API_BASE_URL}/api/auth/google`, { credential: token });
            const { token: authToken, user: responseUser } = response.data;
            
            // Save to localStorage
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(responseUser));
            
            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
            
            setUser(responseUser);
            return response.data;
        } catch (error) {
            console.error('❌ Google sign-in error in AuthContext:', error);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/register`, userData);
            const { token, user: newUser } = response.data;
            
            // Save to localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(newUser));
            
            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            setUser(newUser);
            return response.data;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    };

    const updateUser = (userData) => {
        // Update user in state and localStorage
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, googleSignIn, register, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};