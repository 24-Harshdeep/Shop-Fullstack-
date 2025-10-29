import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../../config/api';

const OrderSummary = ({ cartItems = [] }) => {
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [discountError, setDiscountError] = useState('');
  const [applyingDiscount, setApplyingDiscount] = useState(false);

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let shipping = subtotal > 1000 ? 0 : 50; // Free shipping over ₹1000
  const tax = subtotal * 0.18; // 18% GST
  
  // Apply discount
  let discountAmount = 0;
  if (appliedDiscount) {
    if (appliedDiscount.discountType === 'flat') {
      discountAmount = appliedDiscount.discountValue;
    } else if (appliedDiscount.discountType === 'percentage') {
      discountAmount = (subtotal * appliedDiscount.discountValue) / 100;
    } else if (appliedDiscount.discountType === 'shipping') {
      shipping = 0; // Free shipping
    }
  }
  
  const total = Math.max(0, subtotal + shipping + tax - discountAmount);

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) {
      setDiscountError('Please enter a discount code');
      return;
    }

    setApplyingDiscount(true);
    setDiscountError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setDiscountError('Please login to apply discount codes');
        setApplyingDiscount(false);
        return;
      }

      const response = await axios.post(
        `${API_BASE_URL}/api/games/apply-discount`,
        {
          discountCode: discountCode.trim(),
          orderTotal: subtotal
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAppliedDiscount({
        code: discountCode.trim(),
        discountType: response.data.freeShipping ? 'shipping' : 'flat',
        discountValue: response.data.discountAmount || 0,
        discountLabel: response.data.discountLabel || 'Discount Applied'
      });
      setDiscountError('');
    } catch (error) {
      console.error('Discount error:', error);
      setDiscountError(error.response?.data?.message || 'Invalid discount code');
      setAppliedDiscount(null);
    } finally {
      setApplyingDiscount(false);
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCode('');
    setDiscountError('');
  };

  return (
    <div className="order-summary bg-white rounded-xl shadow-lg p-6 sticky top-4">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>
      
      {/* Cart Items */}
      <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
        {cartItems.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No items in cart</p>
        ) : (
          cartItems.map((item) => (
            <div key={item._id} className="flex items-center space-x-3 pb-4 border-b border-gray-100">
              <img 
                src={item.image || 'https://via.placeholder.com/60'} 
                alt={item.name}
                className="w-16 h-16 object-cover rounded-lg"
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-800 truncate">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-500">
                  Qty: {item.quantity}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-800">
                  ₹{(item.price * item.quantity).toFixed(0)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Discount Code Section */}
      <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
        <label className="block text-sm font-semibold text-gray-800 mb-2">
          🎮 Have a Game Zone Code?
        </label>
        {!appliedDiscount ? (
          <div className="flex space-x-2">
            <input
              type="text"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
              placeholder="Enter code (e.g., GAME123)"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              disabled={applyingDiscount}
            />
            <button
              onClick={handleApplyDiscount}
              disabled={applyingDiscount || !discountCode.trim()}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {applyingDiscount ? 'Applying...' : 'Apply'}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3 bg-green-100 border border-green-300 rounded-lg">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-green-800">
                  {appliedDiscount.discountLabel}
                </p>
                <p className="text-xs text-green-600">Code: {appliedDiscount.code}</p>
              </div>
            </div>
            <button
              onClick={handleRemoveDiscount}
              className="text-red-600 hover:text-red-800 font-semibold text-sm"
            >
              Remove
            </button>
          </div>
        )}
        {discountError && (
          <p className="mt-2 text-sm text-red-600">{discountError}</p>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="space-y-3 border-t border-gray-200 pt-4 mt-4">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-semibold">₹{subtotal.toFixed(0)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span className="font-semibold">
            {shipping === 0 ? (
              <span className="text-green-600">FREE</span>
            ) : (
              `₹${shipping.toFixed(0)}`
            )}
          </span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>GST (18%)</span>
          <span className="font-semibold">₹{tax.toFixed(0)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Discount ({appliedDiscount.discountLabel})</span>
            <span className="font-semibold">-₹{discountAmount.toFixed(0)}</span>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="border-t-2 border-gray-300 mt-4 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-gray-800">Total</span>
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            ₹{total.toFixed(0)}
          </span>
        </div>
      </div>

      {/* Free Shipping Notice */}
      {subtotal < 1000 && !appliedDiscount?.discountType === 'shipping' && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 Add <span className="font-bold">₹{(1000 - subtotal).toFixed(0)}</span> more for FREE shipping!
          </p>
        </div>
      )}

      {/* Secure Checkout Badge */}
      <div className="mt-6 flex items-center justify-center space-x-2 text-green-600">
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        <span className="text-sm font-medium">Secure Checkout</span>
      </div>
    </div>
  );
};

export default OrderSummary;