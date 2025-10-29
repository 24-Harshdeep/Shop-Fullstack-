import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { useCart } from '../context/CartContext';
import CheckoutSteps from '../components/checkout/CheckoutSteps';
import ShippingAddress from '../components/checkout/ShippingAddress';
import PaymentMethod from '../components/checkout/PaymentMethod';
import OrderSummary from '../components/checkout/OrderSummary';

const CheckoutPage = () => {
    const { cart, clearCart } = useCart();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [shippingInfo, setShippingInfo] = useState({
        fullName: '',
        address: '',
        city: '',
        postalCode: '',
        country: '',
        phone: ''
    });
    const [paymentInfo, setPaymentInfo] = useState({
        method: '',
        razorpayMethod: null
    });
    const [paymentDetails, setPaymentDetails] = useState({
        cardNumber: '',
        cardName: '',
        expiryDate: '',
        cvv: ''
    });
    const [discountCode, setDiscountCode] = useState('');
    const [appliedDiscount, setAppliedDiscount] = useState(null);
    const [discountError, setDiscountError] = useState('');
    const [loadingDiscount, setLoadingDiscount] = useState(false);
    const [availableCoupons, setAvailableCoupons] = useState([]);
    const [showCoupons, setShowCoupons] = useState(false);

    // Load available coupons when reaching payment step
    React.useEffect(() => {
        if (currentStep === 2 || currentStep === 3) {
            loadAvailableCoupons();
        }
    }, [currentStep]);

    const loadAvailableCoupons = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await axios.get(`${API_BASE_URL}/api/games/my-discounts`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Filter only unused and not expired coupons
            const validCoupons = response.data.filter(coupon => 
                !coupon.isUsed && new Date(coupon.expiresAt) > new Date()
            );
            setAvailableCoupons(validCoupons);
        } catch (error) {
            console.error('Error loading coupons:', error);
        }
    };

    const applyDiscountCode = async (code) => {
        setLoadingDiscount(true);
        setDiscountError('');
        
        try {
            const token = localStorage.getItem('token');
            const totalPrice = cart.items.reduce((total, item) => {
                const productData = item.product || item;
                const price = productData.price || item.price || 0;
                const quantity = item.quantity || 1;
                return total + (price * quantity);
            }, 0);

            const response = await axios.post(
                `${API_BASE_URL}/api/games/apply-discount`,
                {
                    discountCode: code,
                    orderTotal: totalPrice
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data) {
                setAppliedDiscount({
                    code: code,
                    ...response.data
                });
                setDiscountError('');
                setShowCoupons(false);
            }
        } catch (error) {
            setDiscountError(error.response?.data?.message || 'Invalid or expired discount code');
            setAppliedDiscount(null);
        } finally {
            setLoadingDiscount(false);
        }
    };

    const removeDiscount = () => {
        setAppliedDiscount(null);
        setDiscountCode('');
        setDiscountError('');
    };

    const calculateFinalTotal = () => {
        const subtotal = cart.items.reduce((total, item) => {
            const productData = item.product || item;
            const price = productData.price || item.price || 0;
            const quantity = item.quantity || 1;
            return total + (price * quantity);
        }, 0);

        let discount = 0;
        if (appliedDiscount) {
            discount = appliedDiscount.discountAmount || 0;
        }

        return Math.max(0, subtotal - discount);
    };

    // Redirect to cart if empty
    if (!cart?.items || cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-16">
                <div className="max-w-2xl mx-auto px-4 text-center">
                    <div className="bg-white rounded-xl shadow-lg p-12">
                        <svg className="mx-auto h-24 w-24 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Cart is Empty</h2>
                        <p className="text-gray-600 mb-8">Add some products to your cart before checking out.</p>
                        <button
                            onClick={() => navigate('/products')}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                        >
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const handleShippingSubmit = (data) => {
        setShippingInfo(data);
        setCurrentStep(2);
    };

    const handlePaymentMethodSubmit = (paymentData) => {
        setPaymentInfo(paymentData);
        
        // If COD, skip to order review (step 3)
        // If Razorpay, go to order review directly (Razorpay handles payment UI)
        setCurrentStep(3);
    };

    const handlePaymentDetailsSubmit = (details) => {
        setPaymentDetails(details);
        setCurrentStep(4);
    };

    const handlePlaceOrder = async () => {
        try {
            const token = localStorage.getItem('token');
            
            if (!token) {
                alert('Please login to place an order');
                navigate('/login');
                return;
            }

            console.log('🛒 Preparing order...');
            console.log('Cart items:', cart.items);

            // Validate cart has items
            if (!cart.items || cart.items.length === 0) {
                alert('Your cart is empty. Please add items before checkout.');
                navigate('/products');
                return;
            }

            // Prepare order products data with safe property access
            const products = cart.items.map(item => {
                // Handle different cart item structures
                const productData = item.product || item;
                
                return {
                    name: productData.name || item.name || 'Unknown Product',
                    image: productData.images?.[0] || productData.image || item.image || '',
                    price: productData.price || item.price || 0,
                    quantity: item.quantity || 1
                };
            });

            const subtotal = cart.items.reduce((total, item) => {
                const productData = item.product || item;
                const price = productData.price || item.price || 0;
                const quantity = item.quantity || 1;
                return total + (price * quantity);
            }, 0);

            const totalPrice = calculateFinalTotal();

            console.log('💰 Subtotal:', subtotal);
            console.log('💰 Final total (after discount):', totalPrice);
            console.log('🎟️ Applied discount:', appliedDiscount);
            console.log('📦 Products:', products.length);
            console.log('🏠 Shipping info:', shippingInfo);

            // Validate shipping info
            if (!shippingInfo.address || !shippingInfo.city || !shippingInfo.postalCode || !shippingInfo.country) {
                alert('Please fill in all shipping address fields');
                setCurrentStep(1);
                return;
            }

            // Handle COD orders directly
            if (paymentInfo.method === 'cod') {
                console.log('💵 Processing COD order...');
                
                const orderPayload = {
                    products,
                    shippingAddress: shippingInfo,
                    paymentMethod: 'cod',
                    paymentMode: 'Cash on Delivery',
                    totalPrice,
                    discountCode: appliedDiscount?.code || null,
                    discountAmount: appliedDiscount?.discountAmount || 0
                };

                console.log('📤 Sending order to backend:', orderPayload);

                const response = await axios.post(`${API_BASE_URL}/api/orders`, orderPayload, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                // Mark discount code as used if applied
                if (appliedDiscount?.code) {
                    try {
                        await axios.post(`${API_BASE_URL}/api/games/use-discount`, {
                            discountCode: appliedDiscount.code
                        }, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                    } catch (error) {
                        console.error('Error marking discount as used:', error);
                    }
                }

                console.log('📥 Backend response:', response.data);

                if (response.data.success) {
                    console.log('✅ Order placed successfully!');
                    
                    // Clear cart using context function
                    clearCart();
                    
                    console.log('🎉 Cart cleared, navigating to confirmation...');
                    
                    // Navigate to order confirmation
                    navigate('/order-confirmation', {
                        state: {
                            orderId: response.data.order._id,
                            orderNumber: response.data.order.orderNumber,
                            shippingInfo,
                            items: cart.items,
                            total: totalPrice,
                            paymentMethod: 'Cash on Delivery'
                        }
                    });
                } else {
                    console.error('❌ Order creation failed:', response.data);
                    alert(response.data.message || 'Failed to create order. Please try again.');
                }
            }
            // Handle Razorpay payment
            else if (paymentInfo.method === 'razorpay') {
                // Import Razorpay utility
                const { initiateRazorpayPayment } = await import('../utils/razorpay');
                const { clearCart } = await import('../context/CartContext');
                
                const orderData = {
                    products,
                    shippingAddress: shippingInfo,
                    totalPrice,
                    userEmail: localStorage.getItem('userEmail') || '',
                    razorpayMethod: paymentInfo.razorpayMethod,
                    discountCode: appliedDiscount?.code || null,
                    discountAmount: appliedDiscount?.discountAmount || 0
                };

                // Initiate Razorpay payment (creates order with pending status)
                await initiateRazorpayPayment(orderData, token, () => {
                    localStorage.removeItem('cart');
                    
                    // Mark discount code as used if applied
                    if (appliedDiscount?.code) {
                        axios.post(`${API_BASE_URL}/api/games/use-discount`, {
                            discountCode: appliedDiscount.code
                        }, {
                            headers: { Authorization: `Bearer ${token}` }
                        }).catch(err => console.error('Error marking discount as used:', err));
                    }
                });
                
                // Note: Navigation happens in Razorpay success callback
            }
        } catch (error) {
            console.error('❌ Error placing order:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status
            });
            
            let errorMessage = 'Failed to place order. ';
            
            if (error.response) {
                // Server responded with error
                errorMessage += error.response.data?.message || 'Server error. Please try again.';
            } else if (error.request) {
                // Request made but no response
                errorMessage += 'Cannot connect to server. Please check your internet connection.';
            } else {
                // Something else happened
                errorMessage += error.message || 'Please try again.';
            }
            
            alert(errorMessage);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12">
            <div className="max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
                        Secure Checkout
                    </h1>
                    <p className="text-gray-600">Complete your purchase in a few simple steps</p>
                </div>

                {/* Progress Steps */}
                <CheckoutSteps 
                    step1={currentStep >= 1} 
                    step2={currentStep >= 2} 
                    step3={currentStep >= 3}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-lg p-8">
                            {/* Step 1: Shipping Address */}
                            {currentStep === 1 && (
                                <ShippingAddress 
                                    onSubmit={handleShippingSubmit}
                                    initialData={shippingInfo}
                                />
                            )}

                            {/* Step 2: Payment Method */}
                            {currentStep === 2 && (
                                <PaymentMethod 
                                    onSubmit={handlePaymentMethodSubmit}
                                    selectedMethod={paymentInfo.method}
                                    onBack={() => setCurrentStep(1)}
                                />
                            )}

                            {/* Step 3: Review & Place Order */}
                            {currentStep === 3 && (
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">📋 Review Your Order</h2>
                                    
                                    {/* Shipping Info Review */}
                                    <div className="mb-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center">
                                                <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                Shipping Address
                                            </h3>
                                            <button
                                                onClick={() => setCurrentStep(1)}
                                                className="text-purple-600 dark:text-purple-400 text-sm hover:underline font-semibold"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                                            <strong>{shippingInfo.fullName}</strong><br />
                                            {shippingInfo.address}<br />
                                            {shippingInfo.city}, {shippingInfo.postalCode}<br />
                                            {shippingInfo.country}<br />
                                            📞 {shippingInfo.phone}
                                        </p>
                                    </div>

                                    {/* Payment Method Review */}
                                    <div className="mb-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center">
                                                <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                                </svg>
                                                Payment Method
                                            </h3>
                                            <button
                                                onClick={() => setCurrentStep(2)}
                                                className="text-purple-600 dark:text-purple-400 text-sm hover:underline font-semibold"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                        {paymentInfo.method === 'cod' ? (
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
                                                    <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800 dark:text-white">Cash on Delivery</p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">Pay when you receive the order</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-lg">
                                                    <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M22.436 0l-11.91 7.773-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24zM1.613 24h3.59L14.448 0h-3.59L1.613 24z"/>
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800 dark:text-white">
                                                        {paymentInfo.razorpayMethod === 'card' && 'Credit/Debit Card'}
                                                        {paymentInfo.razorpayMethod === 'upi' && 'UPI Payment'}
                                                        {paymentInfo.razorpayMethod === 'qr' && 'QR Code Payment'}
                                                        {paymentInfo.razorpayMethod === 'netbanking' && 'Net Banking'}
                                                        {paymentInfo.razorpayMethod === 'wallet' && 'Wallet'}
                                                        {paymentInfo.razorpayMethod === 'emi' && 'EMI'}
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">Payment via Razorpay</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Discount Code Section */}
                                    <div className="mb-6 p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-200 dark:border-green-700">
                                        <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center mb-4">
                                            <svg className="w-5 h-5 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Apply Discount Code
                                        </h3>

                                        {appliedDiscount ? (
                                            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border-2 border-green-500">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">Applied Coupon</p>
                                                        <p className="font-bold text-lg text-green-600 dark:text-green-400">{appliedDiscount.code}</p>
                                                        <p className="text-sm text-gray-700 dark:text-gray-300">{appliedDiscount.discountLabel}</p>
                                                        <p className="text-sm font-semibold text-green-600 dark:text-green-400 mt-1">
                                                            Savings: ₹{appliedDiscount.discountAmount?.toFixed(2)}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={removeDiscount}
                                                        className="text-red-600 hover:text-red-700 font-semibold text-sm"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                {availableCoupons.length > 0 && (
                                                    <button
                                                        onClick={() => setShowCoupons(!showCoupons)}
                                                        className="mb-3 text-purple-600 dark:text-purple-400 font-semibold text-sm hover:underline flex items-center"
                                                    >
                                                        🎁 You have {availableCoupons.length} available coupon{availableCoupons.length > 1 ? 's' : ''}
                                                        <svg className={`w-4 h-4 ml-1 transform transition-transform ${showCoupons ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                        </svg>
                                                    </button>
                                                )}

                                                {showCoupons && availableCoupons.length > 0 && (
                                                    <div className="mb-4 space-y-2 max-h-60 overflow-y-auto">
                                                        {availableCoupons.map((coupon) => (
                                                            <div
                                                                key={coupon._id}
                                                                className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-600 flex justify-between items-center hover:border-purple-400 transition-all"
                                                            >
                                                                <div className="flex-1">
                                                                    <p className="font-bold text-purple-600 dark:text-purple-400">{coupon.code}</p>
                                                                    <p className="text-sm text-gray-600 dark:text-gray-400">{coupon.discountLabel}</p>
                                                                    <p className="text-xs text-gray-500 dark:text-gray-500">
                                                                        Expires: {new Date(coupon.expiresAt).toLocaleDateString()}
                                                                    </p>
                                                                </div>
                                                                <button
                                                                    onClick={() => {
                                                                        setDiscountCode(coupon.code);
                                                                        applyDiscountCode(coupon.code);
                                                                    }}
                                                                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                                                                >
                                                                    Apply
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={discountCode}
                                                        onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                                                        placeholder="Enter discount code"
                                                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <button
                                                        onClick={() => applyDiscountCode(discountCode)}
                                                        disabled={!discountCode || loadingDiscount}
                                                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {loadingDiscount ? 'Applying...' : 'Apply'}
                                                    </button>
                                                </div>

                                                {discountError && (
                                                    <p className="text-red-600 text-sm mt-2">{discountError}</p>
                                                )}
                                            </>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-4 mt-8">
                                        <button
                                            onClick={() => setCurrentStep(2)}
                                            className="flex-1 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white transition-all"
                                        >
                                            ← Back
                                        </button>
                                        <button
                                            onClick={handlePlaceOrder}
                                            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg font-bold text-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2"
                                        >
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <span>{paymentInfo.method === 'cod' ? 'Confirm Order' : 'Proceed to Payment'}</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <OrderSummary cartItems={cart.items} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;