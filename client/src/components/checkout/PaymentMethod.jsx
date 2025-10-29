import React, { useState } from 'react';

const PaymentMethod = ({ onSubmit, selectedMethod, onBack }) => {
  const [paymentMethod, setPaymentMethod] = useState(selectedMethod || '');
  const [selectedRazorpayMethod, setSelectedRazorpayMethod] = useState('');

  const paymentMethods = [
    {
      id: 'cod',
      name: 'Cash on Delivery (COD)',
      description: 'Pay with cash when your order is delivered',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      badge: 'NO EXTRA CHARGE'
    }
  ];

  const razorpayMethods = [
    {
      id: 'card',
      name: 'Credit / Debit Card',
      description: 'Visa, Mastercard, RuPay, Amex',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      )
    },
    {
      id: 'upi',
      name: 'UPI',
      description: 'Google Pay, PhonePe, Paytm, BHIM',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
      popular: true
    },
    {
      id: 'qr',
      name: 'QR Code',
      description: 'Scan & Pay with any UPI app',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
      )
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      description: 'All major banks supported',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
        </svg>
      )
    },
    {
      id: 'wallet',
      name: 'Wallets',
      description: 'Paytm, PhonePe, Amazon Pay',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      )
    },
    {
      id: 'emi',
      name: 'EMI',
      description: 'No cost EMI available',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === 'cod') {
      // For COD, submit immediately without additional details
      onSubmit({ method: 'cod', razorpayMethod: null });
    } else if (paymentMethod === 'razorpay' && selectedRazorpayMethod) {
      // For Razorpay, submit with selected method preference
      onSubmit({ method: 'razorpay', razorpayMethod: selectedRazorpayMethod });
    }
  };

  return (
    <div className="payment-method">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">💳 Select Payment Method</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* COD Option */}
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            onClick={() => {
              setPaymentMethod(method.id);
              setSelectedRazorpayMethod('');
            }}
            className={`
              border-2 rounded-xl p-6 cursor-pointer transition-all hover:shadow-lg relative
              ${paymentMethod === method.id 
                ? 'border-green-600 bg-green-50 dark:bg-green-900/20' 
                : 'border-gray-200 dark:border-gray-600 hover:border-green-300 dark:hover:border-green-700'
              }
            `}
          >
            {method.badge && (
              <span className="absolute top-2 right-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-lg">
                {method.badge}
              </span>
            )}
            <div className="flex items-center space-x-4">
              <input
                type="radio"
                id={method.id}
                name="paymentMethod"
                value={method.id}
                checked={paymentMethod === method.id}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setSelectedRazorpayMethod('');
                }}
                className="w-5 h-5 text-green-600 focus:ring-green-500"
              />
              <div className="text-green-600 dark:text-green-400">
                {method.icon}
              </div>
              <div className="flex-1">
                <label htmlFor={method.id} className="block font-semibold text-gray-800 dark:text-white cursor-pointer">
                  {method.name}
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400">{method.description}</p>
              </div>
              {paymentMethod === method.id && (
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          </div>
        ))}

        {/* Razorpay Online Payment Section */}
        <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M22.436 0l-11.91 7.773-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24zM1.613 24h3.59L14.448 0h-3.59L1.613 24z"/>
            </svg>
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Online Payment</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Choose your preferred payment method</p>
            </div>
          </div>

          {/* Razorpay Payment Options Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
            {razorpayMethods.map((method) => (
              <div
                key={method.id}
                onClick={() => {
                  setPaymentMethod('razorpay');
                  setSelectedRazorpayMethod(method.id);
                }}
                className={`
                  border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-md relative
                  ${paymentMethod === 'razorpay' && selectedRazorpayMethod === method.id
                    ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20' 
                    : 'border-gray-200 dark:border-gray-600 hover:border-purple-300'
                  }
                `}
              >
                {method.popular && (
                  <span className="absolute -top-2 -right-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold shadow-lg">
                    Popular
                  </span>
                )}
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className={`${paymentMethod === 'razorpay' && selectedRazorpayMethod === method.id ? 'text-purple-600' : 'text-gray-600'}`}>
                    {method.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-800 dark:text-white">
                      {method.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {method.description}
                    </div>
                  </div>
                  {paymentMethod === 'razorpay' && selectedRazorpayMethod === method.id && (
                    <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Validation Message */}
        {!paymentMethod && (
          <p className="text-red-500 text-sm mt-2">⚠️ Please select a payment method</p>
        )}
        {paymentMethod === 'razorpay' && !selectedRazorpayMethod && (
          <p className="text-red-500 text-sm mt-2">⚠️ Please select a payment option from above</p>
        )}

        {/* Payment Method Info */}
        {paymentMethod === 'razorpay' && selectedRazorpayMethod && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-semibold text-purple-900 dark:text-purple-200 mb-1">Secure Payment with Razorpay</h4>
                <p className="text-sm text-purple-700 dark:text-purple-300 mb-2">
                  You've selected <span className="font-semibold">{razorpayMethods.find(m => m.id === selectedRazorpayMethod)?.name}</span>. 
                  Complete payment details will be entered in the next step.
                </p>
                <ul className="text-sm text-purple-600 dark:text-purple-400 space-y-1">
                  <li>✓ 100% secure and encrypted</li>
                  <li>✓ Instant payment confirmation</li>
                  <li>✓ Powered by Razorpay</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {paymentMethod === 'cod' && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-semibold text-green-900 dark:text-green-200 mb-1">Cash on Delivery</h4>
                <p className="text-sm text-green-700 dark:text-green-300 mb-2">
                  Pay with cash when your order is delivered to your doorstep.
                </p>
                <ul className="text-sm text-green-600 dark:text-green-400 space-y-1">
                  <li>✓ No advance payment required</li>
                  <li>✓ Pay after inspecting the product</li>
                  <li>✓ Keep exact change handy</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {paymentMethod === 'gpay' && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mt-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-semibold text-green-900 dark:text-green-200 mb-1">Google Pay</h4>
                <p className="text-sm text-green-700 dark:text-green-300">
                  You will be redirected to Google Pay to complete your payment securely.
                </p>
              </div>
            </div>
          </div>
        )}

        {paymentMethod === 'phonepe' && (
          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mt-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-semibold text-purple-900 dark:text-purple-200 mb-1">PhonePe</h4>
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  Pay instantly using PhonePe UPI. You will be redirected to complete the payment.
                </p>
              </div>
            </div>
          </div>
        )}

        {paymentMethod === 'upi' && (
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4 mt-4">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-semibold text-orange-900 dark:text-orange-200 mb-1">UPI Payment</h4>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  Pay using any UPI app like BHIM, Paytm, or your bank's UPI.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-4 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white transition-all"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={!paymentMethod || (paymentMethod === 'razorpay' && !selectedRazorpayMethod)}
            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentMethod;