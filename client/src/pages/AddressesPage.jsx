import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import API_BASE_URL from '../config/api';

const AddressesPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [addresses, setAddresses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: false
    });

    const indianStates = [
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
        'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
        'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
        'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
        'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
        'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli',
        'Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
    ];

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchAddresses();
    }, [user, navigate]);

    useEffect(() => {
        console.log('🔍 AddressesPage State:', {
            showForm,
            editingAddress,
            formData,
            addressesCount: addresses.length
        });
    }, [showForm, editingAddress, formData, addresses]);

    const fetchAddresses = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/users/addresses`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAddresses(response.data.addresses || []);
        } catch (error) {
            console.error('Error fetching addresses:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('📝 Submitting form:', formData);
        
        try {
            const token = localStorage.getItem('token');
            console.log('🔑 Token:', token ? 'Present' : 'Missing');
            
            if (!token) {
                alert('Please login first');
                navigate('/login');
                return;
            }

            if (editingAddress) {
                console.log('✏️ Updating address:', editingAddress._id);
                const response = await axios.put(
                    `${API_BASE_URL}/api/users/addresses/${editingAddress._id}`, 
                    formData, 
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );
                console.log('✅ Update response:', response.data);
            } else {
                console.log('➕ Adding new address');
                const response = await axios.post(
                    `${API_BASE_URL}/api/users/addresses`, 
                    formData, 
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );
                console.log('✅ Add response:', response.data);
            }
            
            await fetchAddresses();
            resetForm();
            alert('Address saved successfully! ✅');
        } catch (error) {
            console.error('❌ Error saving address:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            
            const errorMessage = error.response?.data?.message || error.message || 'Failed to save address';
            alert(`Error: ${errorMessage}`);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this address?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_BASE_URL}/api/users/addresses/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchAddresses();
        } catch (error) {
            console.error('Error deleting address:', error);
        }
    };

    const handleSetDefault = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_BASE_URL}/api/users/addresses/${id}/default`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchAddresses();
        } catch (error) {
            console.error('Error setting default address:', error);
        }
    };

    const handleEdit = (address) => {
        setEditingAddress(address);
        setFormData({
            fullName: address.fullName,
            phone: address.phone,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2 || '',
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            isDefault: address.isDefault
        });
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({
            fullName: '',
            phone: '',
            addressLine1: '',
            addressLine2: '',
            city: '',
            state: '',
            pincode: '',
            isDefault: false
        });
        setEditingAddress(null);
        setShowForm(false);
    };

    const fetchLiveLocation = async () => {
        setLoadingLocation(true);
        
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            setLoadingLocation(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                console.log('📍 Live Location:', { latitude, longitude });

                try {
                    // Using Nominatim with proper headers and delay for rate limiting
                    // Wait a bit to respect Nominatim's rate limits
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
                    
                    console.log('🌐 Fetching from:', nominatimUrl);
                    
                    const response = await fetch(nominatimUrl, {
                        method: 'GET',
                        headers: {
                            'Accept': 'application/json',
                            'Accept-Language': 'en'
                        },
                        mode: 'cors'
                    });
                    
                    console.log('📡 Response status:', response.status);
                    
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    console.log('🗺️ Reverse Geocoding Data:', data);

                    if (data && data.address) {
                        const addr = data.address;
                        
                        // Extract address components with better fallbacks
                        const houseNumber = addr.house_number || addr.building || '';
                        const road = addr.road || addr.street || addr.pedestrian || addr.footway || '';
                        const suburb = addr.suburb || addr.neighbourhood || addr.quarter || addr.residential || '';
                        const city = addr.city || addr.town || addr.village || addr.municipality || addr.county || '';
                        const state = addr.state || addr.state_district || '';
                        const postcode = addr.postcode || addr.postal_code || '';
                        
                        // Construct address line with better logic
                        let addressLine1 = '';
                        if (houseNumber && road) {
                            addressLine1 = `${houseNumber}, ${road}`;
                        } else if (road) {
                            addressLine1 = road;
                        } else if (houseNumber) {
                            addressLine1 = houseNumber;
                        } else {
                            // Fallback to first part of display name
                            addressLine1 = data.display_name.split(',')[0];
                        }
                        
                        const addressLine2 = suburb || '';

                        // Map state name to match Indian states list
                        const matchedState = indianStates.find(s => 
                            s.toLowerCase().includes(state.toLowerCase()) || 
                            state.toLowerCase().includes(s.toLowerCase())
                        ) || state;

                        // Update form with location data
                        setFormData(prev => ({
                            ...prev,
                            addressLine1: addressLine1,
                            addressLine2: addressLine2,
                            city: city,
                            state: matchedState,
                            pincode: postcode
                        }));

                        console.log('✅ Form updated with:', {
                            addressLine1,
                            addressLine2,
                            city,
                            state: matchedState,
                            pincode: postcode
                        });

                        alert('✅ Location fetched successfully! Please verify and complete the remaining details.');
                    } else {
                        console.error('❌ No address data in response:', data);
                        alert('Could not fetch address details. Please enter manually.');
                    }
                } catch (error) {
                    console.error('❌ Error fetching address:', error);
                    console.error('Error details:', {
                        message: error.message,
                        name: error.name,
                        type: error.constructor.name
                    });
                    
                    // More specific error message
                    let errorMsg = 'Failed to fetch address details. ';
                    if (error.message.includes('Failed to fetch')) {
                        errorMsg += 'Network error. Please check your internet connection and try again.';
                    } else if (error.message.includes('429')) {
                        errorMsg += 'Too many requests. Please wait a moment and try again.';
                    } else {
                        errorMsg += 'Please enter manually or try again.';
                    }
                    
                    alert(errorMsg);
                } finally {
                    setLoadingLocation(false);
                }
            },
            (error) => {
                console.error('Geolocation error:', error);
                console.error('Error code:', error.code);
                console.error('Error message:', error.message);
                
                let errorMessage = 'Could not get your location. ';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Please allow location access in your browser settings.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information is unavailable. Make sure GPS is enabled.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out. Please try again.';
                        break;
                    default:
                        errorMessage += 'An unknown error occurred. Please try again.';
                }
                
                alert(errorMessage);
                setLoadingLocation(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        📍 Manage Delivery Addresses
                    </h1>
                    {!showForm && (
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors font-semibold"
                        >
                            + Add New Address
                        </button>
                    )}
                </div>

                {showForm && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 relative z-10">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                                {editingAddress ? 'Edit Address' : 'Add New Address'}
                            </h2>
                            <button
                                type="button"
                                onClick={fetchLiveLocation}
                                disabled={loadingLocation}
                                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all font-semibold shadow-md hover:shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loadingLocation ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Fetching...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        Use My Location
                                    </>
                                )}
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4" autoComplete="on">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    name="fullName"
                                    required
                                    tabIndex="1"
                                    autoComplete="name"
                                    value={formData.fullName}
                                    onChange={(e) => {
                                        console.log('✏️ Typing fullName:', e.target.value);
                                        setFormData({ ...formData, fullName: e.target.value });
                                    }}
                                    onFocus={() => console.log('🎯 Focused: Full Name')}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    required
                                    autoComplete="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                    placeholder="+91 98765 43210"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Address Line 1 *
                                </label>
                                <input
                                    type="text"
                                    name="addressLine1"
                                    required
                                    autoComplete="address-line1"
                                    value={formData.addressLine1}
                                    onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                    placeholder="House No., Building Name, Street"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Address Line 2
                                </label>
                                <input
                                    type="text"
                                    name="addressLine2"
                                    autoComplete="address-line2"
                                    value={formData.addressLine2}
                                    onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                    placeholder="Landmark, Area"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    City *
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    required
                                    autoComplete="address-level2"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                    placeholder="Mumbai"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    State *
                                </label>
                                <select
                                    name="state"
                                    required
                                    autoComplete="address-level1"
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Select State</option>
                                    {indianStates.map((state) => (
                                        <option key={state} value={state}>{state}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Pincode *
                                </label>
                                <input
                                    type="text"
                                    name="pincode"
                                    required
                                    pattern="[0-9]{6}"
                                    autoComplete="postal-code"
                                    value={formData.pincode}
                                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                                    placeholder="400001"
                                    maxLength="6"
                                />
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="isDefault"
                                    checked={formData.isDefault}
                                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                />
                                <label htmlFor="isDefault" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Set as default address
                                </label>
                            </div>
                            <div className="md:col-span-2 flex gap-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors font-semibold"
                                >
                                    {editingAddress ? 'Update Address' : 'Save Address'}
                                </button>
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="flex-1 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white px-6 py-3 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors font-semibold"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {addresses.length === 0 ? (
                        <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                            <div className="text-6xl mb-4">📦</div>
                            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                                No Addresses Saved
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                Add your first delivery address to make checkout faster
                            </p>
                        </div>
                    ) : (
                        addresses.map((address) => (
                            <div
                                key={address._id}
                                className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 relative ${
                                    address.isDefault ? 'border-2 border-purple-500' : ''
                                }`}
                            >
                                {address.isDefault && (
                                    <div className="absolute top-4 right-4">
                                        <span className="bg-purple-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                                            DEFAULT
                                        </span>
                                    </div>
                                )}
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">
                                    {address.fullName}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-1">
                                    📞 {address.phone}
                                </p>
                                <p className="text-gray-700 dark:text-gray-300 mb-1">
                                    {address.addressLine1}
                                </p>
                                {address.addressLine2 && (
                                    <p className="text-gray-700 dark:text-gray-300 mb-1">
                                        {address.addressLine2}
                                    </p>
                                )}
                                <p className="text-gray-700 dark:text-gray-300 mb-4">
                                    {address.city}, {address.state} - {address.pincode}
                                </p>
                                <div className="flex gap-2 flex-wrap">
                                    <button
                                        onClick={() => handleEdit(address)}
                                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
                                    >
                                        ✏️ Edit
                                    </button>
                                    {!address.isDefault && (
                                        <button
                                            onClick={() => handleSetDefault(address._id)}
                                            className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors text-sm font-semibold"
                                        >
                                            ⭐ Set Default
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(address._id)}
                                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold"
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AddressesPage;
