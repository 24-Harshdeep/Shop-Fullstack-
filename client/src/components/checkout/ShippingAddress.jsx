import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import API_BASE_URL from '../../config/api';

const ShippingAddress = ({ onSubmit, initialData = {} }) => {
  const { user } = useAuth();
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [address, setAddress] = useState({
    fullName: initialData.fullName || '',
    address: initialData.address || '',
    city: initialData.city || '',
    postalCode: initialData.postalCode || '',
    country: initialData.country || '',
    phone: initialData.phone || ''
  });

  const [errors, setErrors] = useState({});

  // Fetch saved addresses on mount
  useEffect(() => {
    fetchSavedAddresses();
  }, []);

  // Auto-select default address if available
  useEffect(() => {
    if (savedAddresses.length > 0 && !selectedAddressId) {
      const defaultAddr = savedAddresses.find(addr => addr.isDefault);
      if (defaultAddr) {
        selectSavedAddress(defaultAddr);
      }
    }
  }, [savedAddresses]);

  const fetchSavedAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`${API_BASE_URL}/api/users/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedAddresses(response.data.addresses || []);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const selectSavedAddress = (savedAddr) => {
    setSelectedAddressId(savedAddr._id);
    setShowNewAddressForm(false);
    
    // Map saved address format to shipping format
    setAddress({
      fullName: savedAddr.fullName,
      address: `${savedAddr.addressLine1}${savedAddr.addressLine2 ? ', ' + savedAddr.addressLine2 : ''}`,
      city: savedAddr.city,
      postalCode: savedAddr.pincode,
      country: 'India', // or savedAddr.country if you add it
      phone: savedAddr.phone
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};
    if (!address.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!address.address.trim()) newErrors.address = 'Address is required';
    if (!address.city.trim()) newErrors.city = 'City is required';
    if (!address.postalCode.trim()) newErrors.postalCode = 'Postal code is required';
    if (!address.country.trim()) newErrors.country = 'Country is required';
    if (!address.phone.trim()) newErrors.phone = 'Phone number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(address);
    }
  };

  const handleInputChange = (field, value) => {
    setAddress({ ...address, [field]: value });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  return (
    <div className="shipping-address">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">📦 Shipping Information</h2>
      
      {/* Saved Addresses Section */}
      {savedAddresses.length > 0 && !showNewAddressForm && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Select Delivery Address</h3>
            <button
              type="button"
              onClick={() => {
                setShowNewAddressForm(true);
                setSelectedAddressId(null);
                setAddress({
                  fullName: '',
                  address: '',
                  city: '',
                  postalCode: '',
                  country: '',
                  phone: ''
                });
              }}
              className="text-purple-600 hover:text-purple-700 font-medium text-sm"
            >
              + Add New Address
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {savedAddresses.map((savedAddr) => (
              <div
                key={savedAddr._id}
                onClick={() => selectSavedAddress(savedAddr)}
                className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedAddressId === savedAddr._id
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-700'
                }`}
              >
                {savedAddr.isDefault && (
                  <span className="absolute top-2 right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                    DEFAULT
                  </span>
                )}
                {selectedAddressId === savedAddr._id && (
                  <div className="absolute top-2 left-2">
                    <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <h4 className="font-semibold text-gray-800 dark:text-white mb-1 mt-6">{savedAddr.fullName}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">📞 {savedAddr.phone}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                  {savedAddr.addressLine1}
                  {savedAddr.addressLine2 && <>, {savedAddr.addressLine2}</>}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {savedAddr.city}, {savedAddr.state} - {savedAddr.pincode}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Address Form or Selected Address Form */}
      {(showNewAddressForm || savedAddresses.length === 0 || selectedAddressId) && (
        <>
          {savedAddresses.length > 0 && showNewAddressForm && (
            <button
              type="button"
              onClick={() => setShowNewAddressForm(false)}
              className="mb-4 text-purple-600 hover:text-purple-700 font-medium text-sm flex items-center"
            >
              ← Back to Saved Addresses
            </button>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name *
          </label>
          <input
            type="text"
            value={address.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
              errors.fullName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="John Doe"
          />
          {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Street Address *
          </label>
          <input
            type="text"
            value={address.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
              errors.address ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="123 Main Street, Apt 4B"
          />
          {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City *
            </label>
            <input
              type="text"
              value={address.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                errors.city ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="New York"
            />
            {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Postal Code *
            </label>
            <input
              type="text"
              value={address.postalCode}
              onChange={(e) => handleInputChange('postalCode', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                errors.postalCode ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="10001"
            />
            {errors.postalCode && <p className="text-red-500 text-sm mt-1">{errors.postalCode}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Country *
          </label>
          <select
            value={address.country}
            onChange={(e) => handleInputChange('country', e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
              errors.country ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select Country</option>
            <option value="United States">United States</option>
            <option value="Canada">Canada</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Australia">Australia</option>
            <option value="Germany">Germany</option>
            <option value="France">France</option>
            <option value="India">India</option>
            <option value="Other">Other</option>
          </select>
          {errors.country && <p className="text-red-500 text-sm mt-1">{errors.country}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            value={address.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
              errors.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="+1 (555) 123-4567"
          />
          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
        </div>

        <button 
          type="submit" 
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all"
        >
          Continue to Payment
        </button>
      </form>
        </>
      )}
    </div>
  );
};

export default ShippingAddress;