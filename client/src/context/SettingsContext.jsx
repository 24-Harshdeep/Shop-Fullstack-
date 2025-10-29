import React, { createContext, useState, useContext, useEffect } from 'react';

const SettingsContext = createContext();

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};

const translations = {
    en: {
        // Navigation
        home: 'Home',
        products: 'Products',
        cart: 'Cart',
        login: 'Login',
        register: 'Register',
        profile: 'Profile',
        myOrders: 'My Orders',
        sellProduct: 'Sell Product',
        logout: 'Logout',
        
        // Common
        addToCart: 'Add to Cart',
        buyNow: 'Buy Now',
        search: 'Search products...',
        filter: 'Filters',
        clearAll: 'Clear All',
        categories: 'Categories',
        priceRange: 'Price Range',
        rating: 'Rating',
        allPrices: 'All Prices',
        
        // Product
        productDetails: 'Product Details',
        description: 'Description',
        price: 'Price',
        inStock: 'In Stock',
        outOfStock: 'Out of Stock',
        
        // Cart
        shoppingCart: 'Shopping Cart',
        total: 'Total',
        checkout: 'Checkout',
        emptyCart: 'Your cart is empty',
        continueShopping: 'Continue Shopping',
        
        // Orders
        orderHistory: 'Order History',
        orderStatus: 'Order Status',
        orderDate: 'Order Date',
        deliveryLocation: 'Delivery Location',
        selectLocation: 'Select Delivery Location',
        
        // Theme
        darkMode: 'Dark Mode',
        lightMode: 'Light Mode',
        
        // Language
        language: 'Language',
        selectLanguage: 'Select Language',
        
        // Chatbot
        chatbotGreeting: 'Hi! 👋 I\'m your shopping assistant. How can I help you today?',
        chatbotHelpTopics: 'I can help you with:\n• Finding products\n• Checkout process\n• Shipping info\n• Order tracking\n• Returns & refunds\n\nWhat would you like to know?',
        chatbotProductsResponse: 'We have amazing products across multiple categories! 🛍️\n\n📦 Categories:\n• Fashion - Bags, scarves, clothing\n• Home Decor - Furniture, art, decorations  \n• Accessories - Jewelry, wallets, bags\n• Handmade - Unique artisan items\n\nClick on "Products" in the menu to browse, or tell me what you\'re looking for!',
        chatbotCartResponse: 'Managing your cart is easy! 🛒\n\n1. Click "Add to Cart" on any product\n2. View your cart by clicking the cart icon 🛒 in the header\n3. Update quantities or remove items\n4. Click "Proceed to Checkout" when ready\n\nYour cart is saved automatically!',
        chatbotShippingResponse: '📦 Shipping Information:\n\n• Standard Shipping: 5-7 business days\n• Express Shipping: 2-3 business days\n• FREE shipping on orders over $100!\n• Tracking number provided after shipment\n\nWe ship worldwide! 🌍',
        chatbotReturnsResponse: '🔄 Returns & Refunds:\n\n• 30-day return policy\n• Items must be unused and in original packaging\n• Free return shipping\n• Refunds processed within 5-7 business days\n\nNeed to return something? Contact support@shophub.com',
        chatbotPaymentResponse: '💳 Payment Options:\n\nWe accept:\n• Credit/Debit Cards (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\nAll payments are secure and encrypted! 🔒',
        chatbotHelpResponse: 'I\'m here to help! 🤝\n\nCommon topics:\n• Products & Categories\n• Ordering & Checkout\n• Shipping & Delivery\n• Returns & Refunds\n• Account Issues\n\nWhat specific question do you have?',
        chatbotTrackingResponse: '📍 Track Your Order:\n\n1. Go to your Profile page\n2. Click "Order History"\n3. Find your order and click "Track Order"\n\nYou\'ll receive a tracking number via email once your order ships!',
        chatbotDefaultResponse: 'I\'m not sure about that, but I can help you with:\n\n• 🛍️ Finding products\n• 🛒 Cart & Checkout\n• 📦 Shipping info\n• 🔄 Returns & exchanges\n• 💳 Payment methods\n• 📍 Order tracking\n\nWhat would you like to know?',
        chatbotQuickReplyProducts: '🛍️ Browse Products',
        chatbotQuickReplyCart: '🛒 How to Order',
        chatbotQuickReplyShipping: '📦 Shipping Info',
        chatbotQuickReplyReturns: '🔄 Returns',
        chatbotPlaceholder: 'Type your message...',
        chatbotTyping: 'typing...',
        
        // Authentication & Forms
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        fullName: 'Full Name',
        rememberMe: 'Remember me',
        forgotPassword: 'Forgot password?',
        signIn: 'Sign In',
        signUp: 'Sign Up',
        signInWithGoogle: 'Sign in with Google',
        createAccount: 'Create Account',
        alreadyHaveAccount: 'Already have an account?',
        dontHaveAccount: "Don't have an account?",
        backToLogin: 'Back to Login',
        
        // Forgot Password
        forgotPasswordTitle: 'Forgot Password?',
        verifyResetCode: 'Verify Reset Code',
        resetPassword: 'Reset Password',
        sendResetCode: 'Send Reset Code',
        enterEmailDesc: 'Enter your email to receive a reset code',
        enterCodeDesc: 'Enter the code sent to your email',
        createNewPassword: 'Create a new password for your account',
        newPassword: 'New Password',
        resetCode: 'Reset Code',
        verifyCode: 'Verify Code',
        backToEmail: '← Back to email',
        
        // Validation Messages
        emailRequired: 'Email is required',
        passwordRequired: 'Password is required',
        invalidEmail: 'Please enter a valid email address',
        passwordTooShort: 'Password must be at least 6 characters',
        passwordsDontMatch: 'Passwords do not match',
        fieldRequired: 'This field is required',
        
        // Success Messages
        loginSuccessful: 'Login successful!',
        registrationSuccessful: 'Registration successful!',
        passwordResetSuccessful: 'Password reset successful!',
        otpSent: 'OTP sent to your email',
        codeVerified: 'Code verified successfully',
        profileUpdated: 'Profile updated successfully',
        
        // Error Messages
        loginFailed: 'Login failed. Please check your credentials.',
        registrationFailed: 'Registration failed. Please try again.',
        invalidCredentials: 'Invalid email or password',
        userExists: 'User already exists with this email',
        invalidOTP: 'Invalid or expired OTP',
        serverError: 'Server error. Please try again.',
        
        // Product Details
        addToWishlist: 'Add to Wishlist',
        quantity: 'Quantity',
        relatedProducts: 'Related Products',
        specifications: 'Specifications',
        customerReviews: 'Customer Reviews',
        writeReview: 'Write a Review',
        submitReview: 'Submit Review',
        yourReview: 'Your Review',
        ratingLabel: 'Rating',
        reviewComment: 'Your comment',
        noReviews: 'No reviews yet',
        beTheFirst: 'Be the first to review!',
        
        // Cart & Checkout
        removeItem: 'Remove',
        updateQuantity: 'Update Quantity',
        applyCoupon: 'Apply Coupon',
        couponCode: 'Coupon Code',
        subtotal: 'Subtotal',
        shipping: 'Shipping',
        tax: 'Tax',
        discount: 'Discount',
        grandTotal: 'Grand Total',
        proceedToCheckout: 'Proceed to Checkout',
        shippingAddress: 'Shipping Address',
        billingAddress: 'Billing Address',
        paymentMethod: 'Payment Method',
        orderSummary: 'Order Summary',
        placeOrder: 'Place Order',
        continueToPayment: 'Continue to Payment',
        
        // Profile & Account
        accountSettings: 'Account Settings',
        personalInfo: 'Personal Information',
        changePassword: 'Change Password',
        currentPassword: 'Current Password',
        emailPreferences: 'Email Preferences',
        savedAddresses: 'Saved Addresses',
        addNewAddress: 'Add New Address',
        editProfile: 'Edit Profile',
        saveChanges: 'Save Changes',
        cancel: 'Cancel',
        
        // Orders
        trackOrder: 'Track Order',
        orderDetails: 'Order Details',
        cancelOrder: 'Cancel Order',
        returnOrder: 'Return Order',
        reorder: 'Reorder',
        orderNumber: 'Order Number',
        orderTotal: 'Order Total',
        paymentStatus: 'Payment Status',
        deliveryStatus: 'Delivery Status',
        estimatedDelivery: 'Estimated Delivery',
        
        // Status
        pending: 'Pending',
        processing: 'Processing',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
        refunded: 'Refunded',
        
        // Actions
        save: 'Save',
        edit: 'Edit',
        delete: 'Delete',
        confirm: 'Confirm',
        back: 'Back',
        next: 'Next',
        submit: 'Submit',
        apply: 'Apply',
        close: 'Close',
        viewAll: 'View All',
        loadMore: 'Load More',
        
        // Footer
        aboutUs: 'About Us',
        contactUs: 'Contact Us',
        privacyPolicy: 'Privacy Policy',
        termsOfService: 'Terms of Service',
        helpCenter: 'Help Center',
        faq: 'FAQ',
        customerSupport: 'Customer Support',
        followUs: 'Follow Us',
        newsletter: 'Newsletter',
        subscribeNewsletter: 'Subscribe to our newsletter',
        enterEmail: 'Enter your email',
        subscribe: 'Subscribe',
        allRightsReserved: 'All rights reserved',
        
        // Additional
        loading: 'Loading...',
        noResults: 'No results found',
        tryAgain: 'Try Again',
        or: 'or',
        continueAsGuest: 'Continue as Guest',
        welcomeBack: 'Welcome Back',
        joinUs: 'Join ShopHub today',
        settings: 'Settings',
        notifications: 'Notifications'
    },
    hi: {
        // Navigation
        home: 'होम',
        products: 'उत्पाद',
        cart: 'कार्ट',
        login: 'लॉगिन',
        register: 'पंजीकरण',
        profile: 'प्रोफ़ाइल',
        myOrders: 'मेरे ऑर्डर',
        sellProduct: 'उत्पाद बेचें',
        logout: 'लॉगआउट',
        
        // Common
        addToCart: 'कार्ट में जोड़ें',
        buyNow: 'अभी खरीदें',
        search: 'उत्पाद खोजें...',
        filter: 'फ़िल्टर',
        clearAll: 'सभी साफ़ करें',
        categories: 'श्रेणियां',
        priceRange: 'मूल्य सीमा',
        rating: 'रेटिंग',
        allPrices: 'सभी कीमतें',
        
        // Product
        productDetails: 'उत्पाद विवरण',
        description: 'विवरण',
        price: 'कीमत',
        inStock: 'स्टॉक में',
        outOfStock: 'स्टॉक ख़त्म',
        
        // Cart
        shoppingCart: 'शॉपिंग कार्ट',
        total: 'कुल',
        checkout: 'चेकआउट',
        emptyCart: 'आपकी कार्ट खाली है',
        continueShopping: 'खरीदारी जारी रखें',
        
        // Orders
        orderHistory: 'ऑर्डर इतिहास',
        orderStatus: 'ऑर्डर स्थिति',
        orderDate: 'ऑर्डर दिनांक',
        deliveryLocation: 'डिलीवरी स्थान',
        selectLocation: 'डिलीवरी स्थान चुनें',
        
        // Theme
        darkMode: 'डार्क मोड',
        lightMode: 'लाइट मोड',
        
        // Language
        language: 'भाषा',
        selectLanguage: 'भाषा चुनें',
        
        // Chatbot
        chatbotGreeting: 'नमस्ते! 👋 मैं आपका शॉपिंग सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?',
        chatbotHelpTopics: 'मैं आपकी मदद कर सकता हूं:\n• उत्पाद खोजने में\n• चेकआउट प्रक्रिया में\n• शिपिंग जानकारी\n• ऑर्डर ट्रैकिंग\n• रिटर्न और रिफंड\n\nआप क्या जानना चाहेंगे?',
        chatbotProductsResponse: 'हमारे पास कई श्रेणियों में अद्भुत उत्पाद हैं! 🛍️\n\n📦 श्रेणियां:\n• फैशन - बैग, स्कार्फ, कपड़े\n• होम डेकोर - फर्नीचर, कला, सजावट\n• एक्सेसरीज - ज्वेलरी, वॉलेट, बैग\n• हस्तनिर्मित - अनोखे कारीगर आइटम\n\nब्राउज़ करने के लिए मेनू में "उत्पाद" पर क्लिक करें!',
        chatbotCartResponse: 'अपनी कार्ट का प्रबंधन करना आसान है! 🛒\n\n1. किसी भी उत्पाद पर "कार्ट में जोड़ें" पर क्लिक करें\n2. हेडर में कार्ट आइकन 🛒 पर क्लिक करके अपनी कार्ट देखें\n3. मात्रा अपडेट करें या आइटम हटाएं\n4. तैयार होने पर "चेकआउट पर आगे बढ़ें" पर क्लिक करें\n\nआपकी कार्ट स्वचालित रूप से सहेजी जाती है!',
        chatbotShippingResponse: '📦 शिपिंग जानकारी:\n\n• स्टैंडर्ड शिपिंग: 5-7 व्यावसायिक दिन\n• एक्सप्रेस शिपिंग: 2-3 व्यावसायिक दिन\n• ₹100 से अधिक के ऑर्डर पर मुफ्त शिपिंग!\n• शिपमेंट के बाद ट्रैकिंग नंबर प्रदान किया जाता है\n\nहम दुनिया भर में शिप करते हैं! 🌍',
        chatbotReturnsResponse: '🔄 रिटर्न और रिफंड:\n\n• 30-दिन की रिटर्न पॉलिसी\n• आइटम अप्रयुक्त और मूल पैकेजिंग में होने चाहिए\n• मुफ्त रिटर्न शिपिंग\n• 5-7 व्यावसायिक दिनों में रिफंड प्रोसेस किया जाता है\n\nकुछ रिटर्न करना है? support@shophub.com पर संपर्क करें',
        chatbotPaymentResponse: '💳 भुगतान विकल्प:\n\nहम स्वीकार करते हैं:\n• क्रेडिट/डेबिट कार्ड (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\nसभी भुगतान सुरक्षित और एन्क्रिप्टेड हैं! 🔒',
        chatbotHelpResponse: 'मैं मदद के लिए यहां हूं! 🤝\n\nसामान्य विषय:\n• उत्पाद और श्रेणियां\n• ऑर्डरिंग और चेकआउट\n• शिपिंग और डिलीवरी\n• रिटर्न और रिफंड\n• खाता मुद्दे\n\nआपका विशिष्ट प्रश्न क्या है?',
        chatbotTrackingResponse: '📍 अपने ऑर्डर को ट्रैक करें:\n\n1. अपने प्रोफाइल पेज पर जाएं\n2. "ऑर्डर इतिहास" पर क्लिक करें\n3. अपना ऑर्डर खोजें और "ऑर्डर ट्रैक करें" पर क्लिक करें\n\nआपके ऑर्डर के शिप होने पर आपको ईमेल के माध्यम से ट्रैकिंग नंबर मिलेगा!',
        chatbotDefaultResponse: 'मुझे इसके बारे में यकीन नहीं है, लेकिन मैं आपकी मदद कर सकता हूं:\n\n• 🛍️ उत्पाद खोजने में\n• 🛒 कार्ट और चेकआउट\n• 📦 शिपिंग जानकारी\n• 🔄 रिटर्न और एक्सचेंज\n• 💳 भुगतान विधियां\n• 📍 ऑर्डर ट्रैकिंग\n\nआप क्या जानना चाहेंगे?',
        chatbotQuickReplyProducts: '🛍️ उत्पाद ब्राउज़ करें',
        chatbotQuickReplyCart: '🛒 ऑर्डर कैसे करें',
        chatbotQuickReplyShipping: '📦 शिपिंग जानकारी',
        chatbotQuickReplyReturns: '🔄 रिटर्न',
        chatbotPlaceholder: 'अपना संदेश लिखें...',
        chatbotTyping: 'लिख रहा है...'
    },
    es: {
        // Navigation
        home: 'Inicio',
        products: 'Productos',
        cart: 'Carrito',
        login: 'Iniciar sesión',
        register: 'Registrarse',
        profile: 'Perfil',
        myOrders: 'Mis Pedidos',
        sellProduct: 'Vender Producto',
        logout: 'Cerrar sesión',
        
        // Common
        addToCart: 'Añadir al Carrito',
        buyNow: 'Comprar Ahora',
        search: 'Buscar productos...',
        filter: 'Filtros',
        clearAll: 'Limpiar Todo',
        categories: 'Categorías',
        priceRange: 'Rango de Precio',
        rating: 'Calificación',
        allPrices: 'Todos los Precios',
        
        // Product
        productDetails: 'Detalles del Producto',
        description: 'Descripción',
        price: 'Precio',
        inStock: 'En Stock',
        outOfStock: 'Agotado',
        
        // Cart
        shoppingCart: 'Carrito de Compras',
        total: 'Total',
        checkout: 'Pagar',
        emptyCart: 'Tu carrito está vacío',
        continueShopping: 'Continuar Comprando',
        
        // Orders
        orderHistory: 'Historial de Pedidos',
        orderStatus: 'Estado del Pedido',
        orderDate: 'Fecha del Pedido',
        deliveryLocation: 'Ubicación de Entrega',
        selectLocation: 'Seleccionar Ubicación de Entrega',
        
        // Theme
        darkMode: 'Modo Oscuro',
        lightMode: 'Modo Claro',
        
        // Language
        language: 'Idioma',
        selectLanguage: 'Seleccionar Idioma',
        
        // Chatbot
        chatbotGreeting: '¡Hola! 👋 Soy tu asistente de compras. ¿Cómo puedo ayudarte hoy?',
        chatbotHelpTopics: 'Puedo ayudarte con:\n• Encontrar productos\n• Proceso de pago\n• Información de envío\n• Seguimiento de pedidos\n• Devoluciones y reembolsos\n\n¿Qué te gustaría saber?',
        chatbotProductsResponse: '¡Tenemos productos increíbles en múltiples categorías! 🛍️\n\n📦 Categorías:\n• Moda - Bolsos, bufandas, ropa\n• Decoración del hogar - Muebles, arte, decoraciones\n• Accesorios - Joyería, carteras, bolsos\n• Hecho a mano - Artículos artesanales únicos\n\n¡Haz clic en "Productos" en el menú para navegar!',
        chatbotCartResponse: '¡Gestionar tu carrito es fácil! 🛒\n\n1. Haz clic en "Añadir al Carrito" en cualquier producto\n2. Ve tu carrito haciendo clic en el ícono 🛒 en el encabezado\n3. Actualiza cantidades o elimina artículos\n4. Haz clic en "Proceder al Pago" cuando estés listo\n\n¡Tu carrito se guarda automáticamente!',
        chatbotShippingResponse: '📦 Información de Envío:\n\n• Envío Estándar: 5-7 días hábiles\n• Envío Express: 2-3 días hábiles\n• ¡Envío GRATIS en pedidos superiores a $100!\n• Número de seguimiento proporcionado después del envío\n\n¡Enviamos a todo el mundo! 🌍',
        chatbotReturnsResponse: '🔄 Devoluciones y Reembolsos:\n\n• Política de devolución de 30 días\n• Los artículos deben estar sin usar y en embalaje original\n• Envío de devolución gratuito\n• Reembolsos procesados en 5-7 días hábiles\n\n¿Necesitas devolver algo? Contacta support@shophub.com',
        chatbotPaymentResponse: '💳 Opciones de Pago:\n\nAceptamos:\n• Tarjetas de Crédito/Débito (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\n¡Todos los pagos son seguros y encriptados! 🔒',
        chatbotHelpResponse: '¡Estoy aquí para ayudar! 🤝\n\nTemas comunes:\n• Productos y Categorías\n• Pedidos y Pago\n• Envío y Entrega\n• Devoluciones y Reembolsos\n• Problemas de Cuenta\n\n¿Qué pregunta específica tienes?',
        chatbotTrackingResponse: '📍 Rastrea Tu Pedido:\n\n1. Ve a tu página de Perfil\n2. Haz clic en "Historial de Pedidos"\n3. Encuentra tu pedido y haz clic en "Rastrear Pedido"\n\n¡Recibirás un número de seguimiento por correo electrónico una vez que se envíe tu pedido!',
        chatbotDefaultResponse: 'No estoy seguro sobre eso, pero puedo ayudarte con:\n\n• 🛍️ Encontrar productos\n• 🛒 Carrito y Pago\n• 📦 Información de envío\n• 🔄 Devoluciones e intercambios\n• 💳 Métodos de pago\n• 📍 Seguimiento de pedidos\n\n¿Qué te gustaría saber?',
        chatbotQuickReplyProducts: '🛍️ Ver Productos',
        chatbotQuickReplyCart: '🛒 Cómo Ordenar',
        chatbotQuickReplyShipping: '📦 Info de Envío',
        chatbotQuickReplyReturns: '🔄 Devoluciones',
        chatbotPlaceholder: 'Escribe tu mensaje...',
        chatbotTyping: 'escribiendo...'
    },
    fr: {
        // Navigation
        home: 'Accueil',
        products: 'Produits',
        cart: 'Panier',
        login: 'Connexion',
        register: 'S\'inscrire',
        profile: 'Profil',
        myOrders: 'Mes Commandes',
        sellProduct: 'Vendre un Produit',
        logout: 'Déconnexion',
        addToCart: 'Ajouter au Panier',
        search: 'Rechercher des produits...',
        filter: 'Filtres',
        categories: 'Catégories',
        priceRange: 'Gamme de Prix',
        shoppingCart: 'Panier',
        total: 'Total',
        checkout: 'Commander',
        darkMode: 'Mode Sombre',
        lightMode: 'Mode Clair',
        language: 'Langue',
        selectLanguage: 'Sélectionner la Langue',
        deliveryLocation: 'Lieu de Livraison',
        selectLocation: 'Sélectionner le Lieu',
        
        // Chatbot
        chatbotGreeting: 'Bonjour! 👋 Je suis votre assistant shopping. Comment puis-je vous aider aujourd\'hui?',
        chatbotHelpTopics: 'Je peux vous aider avec:\n• Trouver des produits\n• Processus de paiement\n• Informations d\'expédition\n• Suivi des commandes\n• Retours et remboursements\n\nQue voudriez-vous savoir?',
        chatbotProductsResponse: 'Nous avons des produits incroyables dans plusieurs catégories! 🛍️\n\n📦 Catégories:\n• Mode - Sacs, écharpes, vêtements\n• Décoration - Meubles, art, décorations\n• Accessoires - Bijoux, portefeuilles, sacs\n• Fait main - Articles artisanaux uniques\n\nCliquez sur "Produits" dans le menu pour parcourir!',
        chatbotCartResponse: 'Gérer votre panier est facile! 🛒\n\n1. Cliquez sur "Ajouter au Panier" sur n\'importe quel produit\n2. Consultez votre panier en cliquant sur l\'icône 🛒 dans l\'en-tête\n3. Mettez à jour les quantités ou supprimez des articles\n4. Cliquez sur "Passer la commande" quand vous êtes prêt\n\nVotre panier est sauvegardé automatiquement!',
        chatbotShippingResponse: '📦 Informations d\'Expédition:\n\n• Expédition Standard: 5-7 jours ouvrables\n• Expédition Express: 2-3 jours ouvrables\n• Expédition GRATUITE sur les commandes de plus de 100$!\n• Numéro de suivi fourni après l\'expédition\n\nNous expédions dans le monde entier! 🌍',
        chatbotReturnsResponse: '🔄 Retours et Remboursements:\n\n• Politique de retour de 30 jours\n• Les articles doivent être inutilisés et dans leur emballage d\'origine\n• Retour gratuit\n• Remboursements traités sous 5-7 jours ouvrables\n\nBesoin de retourner quelque chose? Contactez support@shophub.com',
        chatbotPaymentResponse: '💳 Options de Paiement:\n\nNous acceptons:\n• Cartes de Crédit/Débit (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\nTous les paiements sont sécurisés et cryptés! 🔒',
        chatbotHelpResponse: 'Je suis là pour vous aider! 🤝\n\nSujets courants:\n• Produits et Catégories\n• Commande et Paiement\n• Expédition et Livraison\n• Retours et Remboursements\n• Problèmes de Compte\n\nQuelle est votre question spécifique?',
        chatbotTrackingResponse: '📍 Suivre Votre Commande:\n\n1. Allez sur votre page de Profil\n2. Cliquez sur "Historique des Commandes"\n3. Trouvez votre commande et cliquez sur "Suivre la Commande"\n\nVous recevrez un numéro de suivi par e-mail une fois votre commande expédiée!',
        chatbotDefaultResponse: 'Je ne suis pas sûr à ce sujet, mais je peux vous aider avec:\n\n• 🛍️ Trouver des produits\n• 🛒 Panier et Paiement\n• 📦 Informations d\'expédition\n• 🔄 Retours et échanges\n• 💳 Méthodes de paiement\n• 📍 Suivi des commandes\n\nQue voudriez-vous savoir?',
        chatbotQuickReplyProducts: '🛍️ Parcourir les Produits',
        chatbotQuickReplyCart: '🛒 Comment Commander',
        chatbotQuickReplyShipping: '📦 Info Expédition',
        chatbotQuickReplyReturns: '🔄 Retours',
        chatbotPlaceholder: 'Tapez votre message...',
        chatbotTyping: 'en train d\'écrire...'
    },
    de: {
        // Navigation
        home: 'Startseite',
        products: 'Produkte',
        cart: 'Warenkorb',
        login: 'Anmelden',
        register: 'Registrieren',
        profile: 'Profil',
        myOrders: 'Meine Bestellungen',
        sellProduct: 'Produkt Verkaufen',
        logout: 'Abmelden',
        addToCart: 'In den Warenkorb',
        search: 'Produkte suchen...',
        filter: 'Filter',
        categories: 'Kategorien',
        priceRange: 'Preisbereich',
        shoppingCart: 'Warenkorb',
        total: 'Gesamt',
        checkout: 'Zur Kasse',
        darkMode: 'Dunkler Modus',
        lightMode: 'Heller Modus',
        language: 'Sprache',
        selectLanguage: 'Sprache Wählen',
        deliveryLocation: 'Lieferort',
        selectLocation: 'Ort Auswählen',
        
        // Chatbot
        chatbotGreeting: 'Hallo! 👋 Ich bin Ihr Einkaufsassistent. Wie kann ich Ihnen heute helfen?',
        chatbotHelpTopics: 'Ich kann Ihnen helfen mit:\n• Produkte finden\n• Checkout-Prozess\n• Versandinformationen\n• Bestellverfolgung\n• Rücksendungen & Erstattungen\n\nWas möchten Sie wissen?',
        chatbotProductsResponse: 'Wir haben tolle Produkte in mehreren Kategorien! 🛍️\n\n📦 Kategorien:\n• Mode - Taschen, Schals, Kleidung\n• Wohndekoration - Möbel, Kunst, Dekorationen\n• Accessoires - Schmuck, Geldbörsen, Taschen\n• Handgemacht - Einzigartige handwerkliche Artikel\n\nKlicken Sie auf "Produkte" im Menü zum Durchsuchen!',
        chatbotCartResponse: 'Ihren Warenkorb zu verwalten ist einfach! 🛒\n\n1. Klicken Sie bei jedem Produkt auf "In den Warenkorb"\n2. Sehen Sie Ihren Warenkorb durch Klick auf das Symbol 🛒 in der Kopfzeile\n3. Aktualisieren Sie Mengen oder entfernen Sie Artikel\n4. Klicken Sie auf "Zur Kasse", wenn Sie bereit sind\n\nIhr Warenkorb wird automatisch gespeichert!',
        chatbotShippingResponse: '📦 Versandinformationen:\n\n• Standardversand: 5-7 Werktage\n• Expressversand: 2-3 Werktage\n• KOSTENLOSER Versand bei Bestellungen über 100€!\n• Sendungsverfolgungsnummer nach Versand bereitgestellt\n\nWir versenden weltweit! 🌍',
        chatbotReturnsResponse: '🔄 Rücksendungen & Erstattungen:\n\n• 30-Tage-Rückgaberecht\n• Artikel müssen unbenutzt und in Originalverpackung sein\n• Kostenloser Rückversand\n• Erstattungen werden innerhalb von 5-7 Werktagen bearbeitet\n\nMöchten Sie etwas zurücksenden? Kontaktieren Sie support@shophub.com',
        chatbotPaymentResponse: '💳 Zahlungsoptionen:\n\nWir akzeptieren:\n• Kredit-/Debitkarten (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\nAlle Zahlungen sind sicher und verschlüsselt! 🔒',
        chatbotHelpResponse: 'Ich bin hier um zu helfen! 🤝\n\nHäufige Themen:\n• Produkte & Kategorien\n• Bestellung & Checkout\n• Versand & Lieferung\n• Rücksendungen & Erstattungen\n• Kontoprobleme\n\nWelche spezifische Frage haben Sie?',
        chatbotTrackingResponse: '📍 Verfolgen Sie Ihre Bestellung:\n\n1. Gehen Sie zu Ihrer Profilseite\n2. Klicken Sie auf "Bestellhistorie"\n3. Finden Sie Ihre Bestellung und klicken Sie auf "Bestellung verfolgen"\n\nSie erhalten eine Sendungsverfolgungsnummer per E-Mail, sobald Ihre Bestellung versendet wird!',
        chatbotDefaultResponse: 'Ich bin mir darüber nicht sicher, aber ich kann Ihnen helfen mit:\n\n• 🛍️ Produkte finden\n• 🛒 Warenkorb & Checkout\n• 📦 Versandinformationen\n• 🔄 Rücksendungen & Umtausch\n• 💳 Zahlungsmethoden\n• 📍 Bestellverfolgung\n\nWas möchten Sie wissen?',
        chatbotQuickReplyProducts: '🛍️ Produkte Durchsuchen',
        chatbotQuickReplyCart: '🛒 Wie Bestellen',
        chatbotQuickReplyShipping: '📦 Versandinfo',
        chatbotQuickReplyReturns: '🔄 Rücksendungen',
        chatbotPlaceholder: 'Geben Sie Ihre Nachricht ein...',
        chatbotTyping: 'tippt...'
    },
    ar: {
        // Navigation
        home: 'الرئيسية',
        products: 'المنتجات',
        cart: 'السلة',
        login: 'تسجيل الدخول',
        register: 'التسجيل',
        profile: 'الملف الشخصي',
        myOrders: 'طلباتي',
        sellProduct: 'بيع منتج',
        logout: 'تسجيل الخروج',
        addToCart: 'أضف إلى السلة',
        search: 'البحث عن المنتجات...',
        filter: 'الفلاتر',
        categories: 'الفئات',
        priceRange: 'نطاق السعر',
        shoppingCart: 'سلة التسوق',
        total: 'المجموع',
        checkout: 'الدفع',
        darkMode: 'الوضع الداكن',
        lightMode: 'الوضع الفاتح',
        language: 'اللغة',
        selectLanguage: 'اختر اللغة',
        deliveryLocation: 'موقع التسليم',
        selectLocation: 'اختر الموقع',
        
        // Chatbot
        chatbotGreeting: 'مرحباً! 👋 أنا مساعد التسوق الخاص بك. كيف يمكنني مساعدتك اليوم؟',
        chatbotHelpTopics: 'يمكنني مساعدتك في:\n• العثور على المنتجات\n• عملية الدفع\n• معلومات الشحن\n• تتبع الطلبات\n• المرتجعات والاسترداد\n\nماذا تريد أن تعرف؟',
        chatbotProductsResponse: 'لدينا منتجات رائعة في فئات متعددة! 🛍️\n\n📦 الفئات:\n• الموضة - حقائب، أوشحة، ملابس\n• ديكور المنزل - أثاث، فن، ديكورات\n• إكسسوارات - مجوهرات، محافظ، حقائب\n• صناعة يدوية - أغراض حرفية فريدة\n\nانقر على "المنتجات" في القائمة للتصفح!',
        chatbotCartResponse: 'إدارة سلتك سهلة! 🛒\n\n1. انقر على "أضف إلى السلة" على أي منتج\n2. اعرض سلتك بالنقر على أيقونة 🛒 في الرأس\n3. حدّث الكميات أو احذف العناصر\n4. انقر على "متابعة الدفع" عندما تكون جاهزاً\n\nيتم حفظ سلتك تلقائياً!',
        chatbotShippingResponse: '📦 معلومات الشحن:\n\n• الشحن القياسي: 5-7 أيام عمل\n• الشحن السريع: 2-3 أيام عمل\n• شحن مجاني للطلبات التي تزيد عن 100 دولار!\n• رقم التتبع مُقدم بعد الشحن\n\nنشحن في جميع أنحاء العالم! 🌍',
        chatbotReturnsResponse: '🔄 المرتجعات والاسترداد:\n\n• سياسة إرجاع 30 يوماً\n• يجب أن تكون العناصر غير مستخدمة وبالتغليف الأصلي\n• شحن مرتجع مجاني\n• يتم معالجة الاسترداد خلال 5-7 أيام عمل\n\nتحتاج لإرجاع شيء؟ اتصل support@shophub.com',
        chatbotPaymentResponse: '💳 خيارات الدفع:\n\nنقبل:\n• بطاقات الائتمان/الخصم (Visa، Mastercard، Amex)\n• PayPal\n• Stripe\n\nجميع المدفوعات آمنة ومشفرة! 🔒',
        chatbotHelpResponse: 'أنا هنا للمساعدة! 🤝\n\nمواضيع شائعة:\n• المنتجات والفئات\n• الطلب والدفع\n• الشحن والتسليم\n• المرتجعات والاسترداد\n• مشاكل الحساب\n\nما هو سؤالك المحدد؟',
        chatbotTrackingResponse: '📍 تتبع طلبك:\n\n1. اذهب إلى صفحة الملف الشخصي\n2. انقر على "سجل الطلبات"\n3. ابحث عن طلبك وانقر على "تتبع الطلب"\n\nستتلقى رقم تتبع عبر البريد الإلكتروني بمجرد شحن طلبك!',
        chatbotDefaultResponse: 'لست متأكداً من ذلك، لكن يمكنني مساعدتك في:\n\n• 🛍️ العثور على المنتجات\n• 🛒 السلة والدفع\n• 📦 معلومات الشحن\n• 🔄 المرتجعات والاستبدال\n• 💳 طرق الدفع\n• 📍 تتبع الطلبات\n\nماذا تريد أن تعرف؟',
        chatbotQuickReplyProducts: '🛍️ تصفح المنتجات',
        chatbotQuickReplyCart: '🛒 كيفية الطلب',
        chatbotQuickReplyShipping: '📦 معلومات الشحن',
        chatbotQuickReplyReturns: '🔄 المرتجعات',
        chatbotPlaceholder: 'اكتب رسالتك...',
        chatbotTyping: 'يكتب...'
    },
    zh: {
        // Navigation
        home: '首页',
        products: '产品',
        cart: '购物车',
        login: '登录',
        register: '注册',
        profile: '个人资料',
        myOrders: '我的订单',
        sellProduct: '出售产品',
        logout: '登出',
        addToCart: '加入购物车',
        search: '搜索产品...',
        filter: '筛选',
        categories: '类别',
        priceRange: '价格范围',
        shoppingCart: '购物车',
        total: '总计',
        checkout: '结账',
        darkMode: '深色模式',
        lightMode: '浅色模式',
        language: '语言',
        selectLanguage: '选择语言',
        deliveryLocation: '配送地址',
        selectLocation: '选择地址',
        
        // Chatbot
        chatbotGreeting: '您好！👋 我是您的购物助手。今天我能帮您什么？',
        chatbotHelpTopics: '我可以帮您：\n• 查找产品\n• 结账流程\n• 配送信息\n• 订单追踪\n• 退货和退款\n\n您想了解什么？',
        chatbotProductsResponse: '我们有多个类别的优质产品！🛍️\n\n📦 类别：\n• 时尚 - 包、围巾、服装\n• 家居装饰 - 家具、艺术品、装饰品\n• 配饰 - 珠宝、钱包、包\n• 手工制作 - 独特的手工艺品\n\n点击菜单中的"产品"浏览！',
        chatbotCartResponse: '管理您的购物车很简单！🛒\n\n1. 在任何产品上点击"加入购物车"\n2. 点击标题中的购物车图标🛒查看您的购物车\n3. 更新数量或删除商品\n4. 准备好后点击"继续结账"\n\n您的购物车会自动保存！',
        chatbotShippingResponse: '📦 配送信息：\n\n• 标准配送：5-7个工作日\n• 快速配送：2-3个工作日\n• 订单满100美元免费配送！\n• 发货后提供追踪号码\n\n我们全球配送！🌍',
        chatbotReturnsResponse: '🔄 退货和退款：\n\n• 30天退货政策\n• 商品必须未使用且保持原包装\n• 免费退货配送\n• 5-7个工作日内处理退款\n\n需要退货？联系 support@shophub.com',
        chatbotPaymentResponse: '💳 支付选项：\n\n我们接受：\n• 信用卡/借记卡（Visa、Mastercard、Amex）\n• PayPal\n• Stripe\n\n所有支付都是安全和加密的！🔒',
        chatbotHelpResponse: '我在这里帮助您！🤝\n\n常见主题：\n• 产品和类别\n• 订购和结账\n• 配送和交付\n• 退货和退款\n• 账户问题\n\n您有什么具体问题？',
        chatbotTrackingResponse: '📍 追踪您的订单：\n\n1. 前往您的个人资料页面\n2. 点击"订单历史"\n3. 找到您的订单并点击"追踪订单"\n\n订单发货后，您将通过电子邮件收到追踪号码！',
        chatbotDefaultResponse: '我不太确定，但我可以帮您：\n\n• 🛍️ 查找产品\n• 🛒 购物车和结账\n• 📦 配送信息\n• 🔄 退货和换货\n• 💳 支付方式\n• 📍 订单追踪\n\n您想了解什么？',
        chatbotQuickReplyProducts: '🛍️ 浏览产品',
        chatbotQuickReplyCart: '🛒 如何订购',
        chatbotQuickReplyShipping: '📦 配送信息',
        chatbotQuickReplyReturns: '🔄 退货',
        chatbotPlaceholder: '输入您的消息...',
        chatbotTyping: '正在输入...'
    },
    ja: {
        // Navigation
        home: 'ホーム',
        products: '商品',
        cart: 'カート',
        login: 'ログイン',
        register: '登録',
        profile: 'プロフィール',
        myOrders: '注文履歴',
        sellProduct: '商品を販売',
        logout: 'ログアウト',
        addToCart: 'カートに追加',
        search: '商品を検索...',
        filter: 'フィルター',
        categories: 'カテゴリー',
        priceRange: '価格帯',
        shoppingCart: 'ショッピングカート',
        total: '合計',
        checkout: 'チェックアウト',
        darkMode: 'ダークモード',
        lightMode: 'ライトモード',
        language: '言語',
        selectLanguage: '言語を選択',
        deliveryLocation: '配送先',
        selectLocation: '場所を選択',
        
        // Chatbot
        chatbotGreeting: 'こんにちは！👋 私はあなたのショッピングアシスタントです。今日はどのようにお手伝いできますか？',
        chatbotHelpTopics: 'お手伝いできること：\n• 商品を探す\n• チェックアウト手順\n• 配送情報\n• 注文追跡\n• 返品と返金\n\n何を知りたいですか？',
        chatbotProductsResponse: '複数のカテゴリーに素晴らしい商品があります！🛍️\n\n📦 カテゴリー：\n• ファッション - バッグ、スカーフ、衣類\n• ホームデコ - 家具、アート、装飾品\n• アクセサリー - ジュエリー、財布、バッグ\n• 手作り - ユニークな職人品\n\nメニューの「商品」をクリックして閲覧してください！',
        chatbotCartResponse: 'カートの管理は簡単です！🛒\n\n1. 任意の商品で「カートに追加」をクリック\n2. ヘッダーのカートアイコン🛒をクリックしてカートを表示\n3. 数量を更新するか商品を削除\n4. 準備ができたら「チェックアウト」をクリック\n\nカートは自動的に保存されます！',
        chatbotShippingResponse: '📦 配送情報：\n\n• 標準配送：5〜7営業日\n• 速達配送：2〜3営業日\n• 100ドル以上のご注文で送料無料！\n• 発送後に追跡番号が提供されます\n\n世界中に発送します！🌍',
        chatbotReturnsResponse: '🔄 返品と返金：\n\n• 30日間の返品ポリシー\n• 商品は未使用で元のパッケージに入っている必要があります\n• 無料返品配送\n• 5〜7営業日以内に返金処理\n\n返品が必要ですか？ support@shophub.com にお問い合わせください',
        chatbotPaymentResponse: '💳 支払いオプション：\n\n受け付けています：\n• クレジット/デビットカード（Visa、Mastercard、Amex）\n• PayPal\n• Stripe\n\nすべての支払いは安全で暗号化されています！🔒',
        chatbotHelpResponse: 'お手伝いします！🤝\n\n一般的なトピック：\n• 商品とカテゴリー\n• 注文とチェックアウト\n• 配送と配達\n• 返品と返金\n• アカウントの問題\n\n具体的な質問は何ですか？',
        chatbotTrackingResponse: '📍 注文を追跡：\n\n1. プロフィールページに移動\n2. 「注文履歴」をクリック\n3. 注文を見つけて「注文を追跡」をクリック\n\n注文が発送されると、メールで追跡番号が届きます！',
        chatbotDefaultResponse: 'それについてはよくわかりませんが、お手伝いできること：\n\n• 🛍️ 商品を探す\n• 🛒 カートとチェックアウト\n• 📦 配送情報\n• 🔄 返品と交換\n• 💳 支払い方法\n• 📍 注文追跡\n\n何を知りたいですか？',
        chatbotQuickReplyProducts: '🛍️ 商品を閲覧',
        chatbotQuickReplyCart: '🛒 注文方法',
        chatbotQuickReplyShipping: '📦 配送情報',
        chatbotQuickReplyReturns: '🔄 返品',
        chatbotPlaceholder: 'メッセージを入力...',
        chatbotTyping: '入力中...'
    },
    pt: {
        // Navigation
        home: 'Início',
        products: 'Produtos',
        cart: 'Carrinho',
        login: 'Entrar',
        register: 'Registrar',
        profile: 'Perfil',
        myOrders: 'Meus Pedidos',
        sellProduct: 'Vender Produto',
        logout: 'Sair',
        addToCart: 'Adicionar ao Carrinho',
        search: 'Pesquisar produtos...',
        filter: 'Filtros',
        categories: 'Categorias',
        priceRange: 'Faixa de Preço',
        shoppingCart: 'Carrinho de Compras',
        total: 'Total',
        checkout: 'Finalizar',
        darkMode: 'Modo Escuro',
        lightMode: 'Modo Claro',
        language: 'Idioma',
        selectLanguage: 'Selecionar Idioma',
        deliveryLocation: 'Local de Entrega',
        selectLocation: 'Selecionar Local',
        
        // Chatbot
        chatbotGreeting: 'Olá! 👋 Sou seu assistente de compras. Como posso ajudá-lo hoje?',
        chatbotHelpTopics: 'Posso ajudá-lo com:\n• Encontrar produtos\n• Processo de checkout\n• Informações de envio\n• Rastreamento de pedidos\n• Devoluções e reembolsos\n\nO que você gostaria de saber?',
        chatbotProductsResponse: 'Temos produtos incríveis em várias categorias! 🛍️\n\n📦 Categorias:\n• Moda - Bolsas, lenços, roupas\n• Decoração - Móveis, arte, decorações\n• Acessórios - Joias, carteiras, bolsas\n• Artesanal - Itens artesanais únicos\n\nClique em "Produtos" no menu para navegar!',
        chatbotCartResponse: 'Gerenciar seu carrinho é fácil! 🛒\n\n1. Clique em "Adicionar ao Carrinho" em qualquer produto\n2. Visualize seu carrinho clicando no ícone 🛒 no cabeçalho\n3. Atualize quantidades ou remova itens\n4. Clique em "Finalizar Compra" quando estiver pronto\n\nSeu carrinho é salvo automaticamente!',
        chatbotShippingResponse: '📦 Informações de Envio:\n\n• Envio Padrão: 5-7 dias úteis\n• Envio Expresso: 2-3 dias úteis\n• Envio GRÁTIS em pedidos acima de R$100!\n• Número de rastreamento fornecido após o envio\n\nEnviamos para todo o mundo! 🌍',
        chatbotReturnsResponse: '🔄 Devoluções e Reembolsos:\n\n• Política de devolução de 30 dias\n• Itens devem estar sem uso e na embalagem original\n• Envio de devolução gratuito\n• Reembolsos processados em 5-7 dias úteis\n\nPrecisa devolver algo? Entre em contato support@shophub.com',
        chatbotPaymentResponse: '💳 Opções de Pagamento:\n\nAceitamos:\n• Cartões de Crédito/Débito (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\nTodos os pagamentos são seguros e criptografados! 🔒',
        chatbotHelpResponse: 'Estou aqui para ajudar! 🤝\n\nTópicos comuns:\n• Produtos e Categorias\n• Pedidos e Checkout\n• Envio e Entrega\n• Devoluções e Reembolsos\n• Problemas de Conta\n\nQual é sua pergunta específica?',
        chatbotTrackingResponse: '📍 Rastreie Seu Pedido:\n\n1. Vá para sua página de Perfil\n2. Clique em "Histórico de Pedidos"\n3. Encontre seu pedido e clique em "Rastrear Pedido"\n\nVocê receberá um número de rastreamento por e-mail assim que seu pedido for enviado!',
        chatbotDefaultResponse: 'Não tenho certeza sobre isso, mas posso ajudá-lo com:\n\n• 🛍️ Encontrar produtos\n• 🛒 Carrinho e Checkout\n• 📦 Informações de envio\n• 🔄 Devoluções e trocas\n• 💳 Métodos de pagamento\n• 📍 Rastreamento de pedidos\n\nO que você gostaria de saber?',
        chatbotQuickReplyProducts: '🛍️ Ver Produtos',
        chatbotQuickReplyCart: '🛒 Como Pedir',
        chatbotQuickReplyShipping: '📦 Info de Envio',
        chatbotQuickReplyReturns: '🔄 Devoluções',
        chatbotPlaceholder: 'Digite sua mensagem...',
        chatbotTyping: 'digitando...'
    },
    ru: {
        // Navigation
        home: 'Главная',
        products: 'Товары',
        cart: 'Корзина',
        login: 'Войти',
        register: 'Регистрация',
        profile: 'Профиль',
        myOrders: 'Мои Заказы',
        sellProduct: 'Продать Товар',
        logout: 'Выйти',
        addToCart: 'В Корзину',
        search: 'Поиск товаров...',
        filter: 'Фильтры',
        categories: 'Категории',
        priceRange: 'Диапазон Цен',
        shoppingCart: 'Корзина',
        total: 'Итого',
        checkout: 'Оформить',
        darkMode: 'Темный Режим',
        lightMode: 'Светлый Режим',
        language: 'Язык',
        selectLanguage: 'Выбрать Язык',
        deliveryLocation: 'Место Доставки',
        selectLocation: 'Выбрать Место',
        
        // Chatbot
        chatbotGreeting: 'Здравствуйте! 👋 Я ваш помощник по покупкам. Как я могу помочь вам сегодня?',
        chatbotHelpTopics: 'Я могу помочь с:\n• Поиск товаров\n• Процесс оформления заказа\n• Информация о доставке\n• Отслеживание заказов\n• Возврат и возмещение\n\nЧто вы хотите узнать?',
        chatbotProductsResponse: 'У нас есть отличные товары в нескольких категориях! 🛍️\n\n📦 Категории:\n• Мода - Сумки, шарфы, одежда\n• Декор - Мебель, искусство, украшения\n• Аксессуары - Украшения, кошельки, сумки\n• Ручная работа - Уникальные изделия ремесленников\n\nНажмите "Товары" в меню для просмотра!',
        chatbotCartResponse: 'Управлять корзиной легко! 🛒\n\n1. Нажмите "В Корзину" на любом товаре\n2. Просмотрите корзину, нажав на значок 🛒 в заголовке\n3. Обновите количество или удалите товары\n4. Нажмите "Оформить заказ", когда будете готовы\n\nВаша корзина сохраняется автоматически!',
        chatbotShippingResponse: '📦 Информация о Доставке:\n\n• Стандартная доставка: 5-7 рабочих дней\n• Экспресс-доставка: 2-3 рабочих дня\n• БЕСПЛАТНАЯ доставка при заказе от $100!\n• Номер отслеживания предоставляется после отправки\n\nМы доставляем по всему миру! 🌍',
        chatbotReturnsResponse: '🔄 Возврат и Возмещение:\n\n• Политика возврата 30 дней\n• Товары должны быть неиспользованными и в оригинальной упаковке\n• Бесплатная обратная доставка\n• Возмещение обрабатывается в течение 5-7 рабочих дней\n\nНужно вернуть товар? Свяжитесь с support@shophub.com',
        chatbotPaymentResponse: '💳 Варианты Оплаты:\n\nМы принимаем:\n• Кредитные/дебетовые карты (Visa, Mastercard, Amex)\n• PayPal\n• Stripe\n\nВсе платежи безопасны и зашифрованы! 🔒',
        chatbotHelpResponse: 'Я здесь, чтобы помочь! 🤝\n\nОбщие темы:\n• Товары и Категории\n• Заказ и Оформление\n• Доставка\n• Возврат и Возмещение\n• Проблемы с Аккаунтом\n\nКакой у вас конкретный вопрос?',
        chatbotTrackingResponse: '📍 Отследите Ваш Заказ:\n\n1. Перейдите на страницу Профиля\n2. Нажмите "История Заказов"\n3. Найдите свой заказ и нажмите "Отследить Заказ"\n\nВы получите номер отслеживания по электронной почте после отправки заказа!',
        chatbotDefaultResponse: 'Я не уверен насчет этого, но могу помочь с:\n\n• 🛍️ Поиск товаров\n• 🛒 Корзина и Оформление\n• 📦 Информация о доставке\n• 🔄 Возврат и обмен\n• 💳 Способы оплаты\n• 📍 Отслеживание заказов\n\nЧто вы хотите узнать?',
        chatbotQuickReplyProducts: '🛍️ Просмотр Товаров',
        chatbotQuickReplyCart: '🛒 Как Заказать',
        chatbotQuickReplyShipping: '📦 Информация о Доставке',
        chatbotQuickReplyReturns: '🔄 Возврат',
        chatbotPlaceholder: 'Введите ваше сообщение...',
        chatbotTyping: 'печатает...'
    }
};

const indianCities = [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata',
    'Surat', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane',
    'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna', 'Vadodara', 'Ghaziabad',
    'Ludhiana', 'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivali',
    'Vasai-Virar', 'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar',
    'Navi Mumbai', 'Allahabad', 'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur',
    'Gwalior', 'Vijayawada', 'Jodhpur', 'Madurai', 'Raipur', 'Kota'
];

export const SettingsProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('language') || 'en';
    });
    
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('theme') || 'light';
    });
    
    const [deliveryLocation, setDeliveryLocation] = useState(() => {
        return localStorage.getItem('deliveryLocation') || '';
    });

    // Apply theme to document
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    // Save language preference
    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    // Save delivery location
    useEffect(() => {
        if (deliveryLocation) {
            localStorage.setItem('deliveryLocation', deliveryLocation);
        }
    }, [deliveryLocation]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const changeLanguage = (lang) => {
        if (translations[lang]) {
            setLanguage(lang);
        }
    };

    const updateDeliveryLocation = (location) => {
        setDeliveryLocation(location);
    };

    const t = (key) => {
        return translations[language]?.[key] || translations.en[key] || key;
    };

    const value = {
        language,
        theme,
        deliveryLocation,
        changeLanguage,
        toggleTheme,
        updateDeliveryLocation,
        t,
        translations,
        indianCities,
        availableLanguages: [
            { code: 'en', name: 'English', flag: '🇬🇧' },
            { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
            { code: 'es', name: 'Español', flag: '🇪🇸' },
            { code: 'fr', name: 'Français', flag: '🇫🇷' },
            { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
            { code: 'ar', name: 'العربية', flag: '🇸🇦' },
            { code: 'zh', name: '中文', flag: '🇨🇳' },
            { code: 'ja', name: '日本語', flag: '🇯🇵' },
            { code: 'pt', name: 'Português', flag: '🇧🇷' },
            { code: 'ru', name: 'Русский', flag: '🇷🇺' }
        ]
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};

export default SettingsContext;
