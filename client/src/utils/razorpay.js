import axios from 'axios';
import API_BASE_URL from '../config/api';

const API_URL = `${API_BASE_URL}/api`;

// Load Razorpay script
export const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

// Initialize Razorpay Payment
export const initiateRazorpayPayment = async (orderData, token, clearCart) => {
    try {
        // Load Razorpay script
        const scriptLoaded = await loadRazorpayScript();
        
        if (!scriptLoaded) {
            throw new Error('Razorpay SDK failed to load');
        }

        // Create Razorpay order on backend (this also creates order in DB with pending status)
        const { data } = await axios.post(
            `${API_URL}/payment/razorpay/create-order`,
            {
                amount: orderData.totalPrice,
                currency: 'INR',
                products: orderData.products,
                shippingAddress: orderData.shippingAddress,
                paymentMethod: 'razorpay',
                razorpayMethod: orderData.razorpayMethod
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!data.success) {
            throw new Error('Failed to create Razorpay order');
        }

        const { order, key_id, orderId, orderNumber } = data;

        // Razorpay options
        const options = {
            key: key_id,
            amount: order.amount,
            currency: order.currency,
            name: 'E-Commerce Store',
            description: `Order #${orderNumber}`,
            order_id: order.id,
            handler: async function (response) {
                try {
                    // Verify payment on backend
                    const verifyResponse = await axios.post(
                        `${API_URL}/payment/razorpay/verify`,
                        {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            orderId: orderId
                        },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    if (verifyResponse.data.success) {
                        // Clear cart
                        if (clearCart) clearCart();
                        
                        // Navigate to order confirmation
                        window.location.href = `/order-confirmation?orderId=${orderId}`;
                    } else {
                        throw new Error('Payment verification failed');
                    }
                } catch (error) {
                    console.error('Payment verification error:', error);
                    alert('Payment verification failed. Please contact support with order number: ' + orderNumber);
                }
            },
            prefill: {
                name: orderData.shippingAddress?.fullName || '',
                email: orderData.userEmail || '',
                contact: orderData.shippingAddress?.phone || ''
            },
            notes: {
                orderId: orderId,
                orderNumber: orderNumber
            },
            theme: {
                color: '#9333ea' // Purple color matching your theme
            },
            modal: {
                ondismiss: async function() {
                    console.log('Payment cancelled by user');
                    
                    // Record payment failure
                    try {
                        await axios.post(
                            `${API_URL}/payment/razorpay/failure`,
                            {
                                orderId: orderId,
                                error: 'Payment cancelled by user'
                            },
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`
                                }
                            }
                        );
                    } catch (err) {
                        console.error('Failed to record payment cancellation:', err);
                    }
                    
                    alert('Payment was cancelled. Your order has been saved and you can retry payment from My Orders page.');
                    window.location.href = '/orders';
                },
                confirm_close: true,
                escape: false,
                backdropclose: false
            },
            retry: {
                enabled: true,
                max_count: 3
            }
        };

        // Configure payment methods based on selected method
        if (orderData.razorpayMethod && orderData.razorpayMethod !== 'card') {
            const methodConfig = getMethodConfig(orderData.razorpayMethod);
            if (methodConfig) {
                options.config = methodConfig;
            }
        }

        // Open Razorpay checkout
        const razorpayInstance = new window.Razorpay(options);
        
        // Handle payment failure
        razorpayInstance.on('payment.failed', async function (response) {
            console.error('Payment failed:', response.error);
            
            try {
                await axios.post(
                    `${API_URL}/payment/razorpay/failure`,
                    {
                        orderId: orderId,
                        error: response.error.description || 'Payment failed'
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
            } catch (err) {
                console.error('Failed to record payment failure:', err);
            }
            
            alert(`Payment failed: ${response.error.description}. Your order has been saved. You can retry from My Orders page.`);
            window.location.href = '/orders';
        });
        
        razorpayInstance.open();

    } catch (error) {
        console.error('Razorpay payment initiation error:', error);
        alert('Failed to initiate payment. Please try again.');
        throw error;
    }
};

// Get payment method configuration for Razorpay
const getMethodConfig = (method) => {
    const configs = {
        upi: {
            display: {
                blocks: {
                    upi: {
                        name: 'Pay via UPI',
                        instruments: [{ method: 'upi' }]
                    }
                },
                sequence: ['upi'],
                preferences: {
                    show_default_blocks: false
                }
            }
        },
        qr: {
            display: {
                blocks: {
                    qr: {
                        name: 'Scan QR Code',
                        instruments: [{ method: 'upi', flows: ['qr'] }]
                    }
                },
                sequence: ['qr'],
                preferences: {
                    show_default_blocks: false
                }
            }
        },
        netbanking: {
            display: {
                blocks: {
                    netbanking: {
                        name: 'Net Banking',
                        instruments: [{ method: 'netbanking' }]
                    }
                },
                sequence: ['netbanking'],
                preferences: {
                    show_default_blocks: false
                }
            }
        },
        wallet: {
            display: {
                blocks: {
                    wallet: {
                        name: 'Wallets',
                        instruments: [{ method: 'wallet' }]
                    }
                },
                sequence: ['wallet'],
                preferences: {
                    show_default_blocks: false
                }
            }
        },
        emi: {
            display: {
                blocks: {
                    emi: {
                        name: 'EMI',
                        instruments: [{ method: 'emi' }]
                    }
                },
                sequence: ['emi'],
                preferences: {
                    show_default_blocks: false
                }
            }
        }
    };
    
    return configs[method] || null;
};

// Helper function to get method display name
export const getMethodName = (method) => {
    const names = {
        card: 'Credit/Debit Card',
        upi: 'UPI',
        qr: 'QR Code',
        netbanking: 'Net Banking',
        wallet: 'Wallets',
        emi: 'EMI',
        cod: 'Cash on Delivery'
    };
    return names[method] || method;
};
