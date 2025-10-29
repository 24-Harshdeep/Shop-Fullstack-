import React, { useState, useRef, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const Chatbot = () => {
    const { t, theme } = useSettings();
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            type: 'bot',
            text: t('chatbotGreeting'),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [gameStats, setGameStats] = useState(null);
    const [redeemedCodes, setRedeemedCodes] = useState([]);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Update initial greeting when language changes
    useEffect(() => {
        setMessages(prev => {
            const newMessages = [...prev];
            if (newMessages.length > 0 && newMessages[0].type === 'bot') {
                newMessages[0] = {
                    ...newMessages[0],
                    text: t('chatbotGreeting')
                };
            }
            return newMessages;
        });
    }, [t]);

    // Fetch game stats and redeemed codes when user is logged in
    useEffect(() => {
        if (user && isOpen) {
            fetchGameData();
        }
    }, [user, isOpen]);

    const fetchGameData = async () => {
        if (!user) return;
        
        try {
            const token = localStorage.getItem('token');
            
            // Fetch game stats
            const statsResponse = await axios.get(`${API_BASE_URL}/api/games/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGameStats(statsResponse.data);

            // Fetch redeemed codes
            const codesResponse = await axios.get(`${API_BASE_URL}/api/games/my-discounts`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRedeemedCodes(codesResponse.data);
        } catch (error) {
            console.error('Error fetching game data:', error);
        }
    };

    const quickResponses = {
        greetings: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'नमस्ते', 'hola', 'bonjour', 'hallo', 'مرحبا', '你好', 'こんにちは', 'olá', 'привет'],
        products: ['products', 'items', 'catalog', 'what do you sell', 'shop', 'browse', 'उत्पाद', 'productos', 'produits', 'produkte', 'منتجات', '产品', '商品', 'produtos', 'товары'],
        cart: ['cart', 'basket', 'checkout', 'order', 'purchase', 'कार्ट', 'carrito', 'panier', 'warenkorb', 'سلة', '购物车', 'カート', 'carrinho', 'корзина'],
        shipping: ['shipping', 'delivery', 'ship', 'how long', 'when will i get', 'शिपिंग', 'envío', 'livraison', 'versand', 'شحن', '配送', '配送', 'entrega', 'доставка'],
        returns: ['return', 'refund', 'exchange', 'cancel', 'रिटर्न', 'devolución', 'retour', 'rückgabe', 'إرجاع', '退货', '返品', 'devolução', 'возврат'],
        payment: ['payment', 'pay', 'credit card', 'paypal', 'stripe', 'how to pay', 'भुगतान', 'pago', 'paiement', 'zahlung', 'دفع', '支付', '支払い', 'pagamento', 'оплата'],
        help: ['help', 'support', 'assistance', 'problem', 'issue', 'मदद', 'ayuda', 'aide', 'hilfe', 'مساعدة', '帮助', 'ヘルプ', 'ajuda', 'помощь'],
        tracking: ['track', 'tracking', 'where is my order', 'order status', 'ट्रैक', 'rastrear', 'suivi', 'verfolgung', 'تتبع', '追踪', '追跡', 'rastrear', 'отслеживание'],
        // Game Zone related
        games: ['game', 'games', 'game zone', 'gamezone', 'play', 'gaming', 'खेल', 'juegos', 'jeux', 'spiele', 'ألعاب', '游戏', 'ゲーム', 'jogos', 'игры'],
        coins: ['coin', 'coins', 'my coins', 'how many coins', 'coin balance', 'सिक्के', 'monedas', 'pièces', 'münzen', 'عملات', '硬币', 'コイン', 'moedas', 'монеты'],
        redeemed: ['redeem', 'redeemed', 'discount code', 'discount codes', 'my codes', 'promo code', 'छूट', 'descuento', 'remise', 'rabatt', 'خصم', '折扣', '割引', 'desconto', 'скидка'],
        stats: ['stats', 'statistics', 'level', 'xp', 'score', 'streak', 'आंकड़े', 'estadísticas', 'statistiques', 'statistiken', 'إحصائيات', '统计', '統計', 'estatísticas', 'статистика']
    };

    const getBotResponse = (userMessage) => {
        const message = userMessage.toLowerCase().trim();
        
        for (const [category, keywords] of Object.entries(quickResponses)) {
            if (keywords.some(keyword => message.includes(keyword))) {
                switch(category) {
                    case 'greetings':
                        return t('chatbotHelpTopics');
                    case 'products':
                        return t('chatbotProductsResponse');
                    case 'cart':
                        return t('chatbotCartResponse');
                    case 'shipping':
                        return t('chatbotShippingResponse');
                    case 'returns':
                        return t('chatbotReturnsResponse');
                    case 'payment':
                        return t('chatbotPaymentResponse');
                    case 'help':
                        return t('chatbotHelpResponse');
                    case 'tracking':
                        return t('chatbotTrackingResponse');
                    case 'games':
                        return getGameZoneResponse();
                    case 'coins':
                        return getCoinsResponse();
                    case 'redeemed':
                        return getRedeemedCodesResponse();
                    case 'stats':
                        return getStatsResponse();
                    default:
                        return t('chatbotDefaultResponse');
                }
            }
        }
        
        return t('chatbotDefaultResponse');
    };

    const getGameZoneResponse = () => {
        if (!user) {
            return "🎮 Game Zone is where you can play fun games and earn coins! Please login to see your game stats.\n\nAvailable games:\n• Bubble Shooter\n• Match-3 Puzzle\n• Memory Cards\n• Quick Tap\n• Mini Quiz\n• Spin The Wheel";
        }
        
        if (!gameStats) {
            return "🎮 Loading your Game Zone stats...";
        }

        return `🎮 Game Zone Stats:\n\n💰 Coins: ${gameStats.coins}\n⭐ Level: ${gameStats.level}\n🎯 Total XP: ${gameStats.xp}\n🔥 Daily Streak: ${gameStats.dailyStreak} days\n🎲 Games Played: ${gameStats.gamesPlayed}\n\n🎁 Play games to earn more coins and redeem discounts!`;
    };

    const getCoinsResponse = () => {
        if (!user) {
            return "💰 Coins are earned by playing games in Game Zone! Please login to see your balance.\n\n100 points = 1 coin\nUse coins to get discount codes!";
        }
        
        if (!gameStats) {
            return "💰 Loading your coin balance...";
        }

        return `💰 Your Coin Balance: ${gameStats.coins} coins\n\n🎯 Total Points: ${gameStats.totalPoints}\n⭐ Level: ${gameStats.level}\n\n💡 Tip: You can redeem coins for:\n• ₹50 OFF (50 coins)\n• ₹100 OFF (100 coins)\n• Free Shipping (30 coins)`;
    };

    const getRedeemedCodesResponse = () => {
        if (!user) {
            return "🎁 Redeemed codes show your discount codes from Game Zone. Please login to view them.";
        }
        
        if (!redeemedCodes || redeemedCodes.length === 0) {
            return `🎁 You haven't redeemed any codes yet!\n\n💰 You have ${gameStats?.coins || 0} coins available.\n\nRedeem coins in Game Zone to get discount codes!`;
        }

        const activeCodes = redeemedCodes.filter(c => !c.isUsed && new Date(c.expiresAt) > new Date());
        const usedCodes = redeemedCodes.filter(c => c.isUsed);
        const expiredCodes = redeemedCodes.filter(c => !c.isUsed && new Date(c.expiresAt) < new Date());

        let response = `🎁 Your Redeemed Codes:\n\n`;
        response += `✅ Active: ${activeCodes.length}\n`;
        response += `✓ Used: ${usedCodes.length}\n`;
        response += `⚠ Expired: ${expiredCodes.length}\n\n`;

        if (activeCodes.length > 0) {
            response += `🎉 Latest Active Code:\n`;
            const latest = activeCodes[0];
            response += `Code: ${latest.code}\n`;
            response += `Discount: ${latest.discountLabel}\n`;
            response += `Expires: ${new Date(latest.expiresAt).toLocaleDateString()}\n`;
        }

        response += `\n📋 View all codes in your Profile page!`;
        
        return response;
    };

    const getStatsResponse = () => {
        if (!user) {
            return "📊 Game statistics track your progress! Please login to see your stats.";
        }
        
        if (!gameStats) {
            return "📊 Loading your statistics...";
        }

        const lastPlayed = gameStats.lastPlayed 
            ? new Date(gameStats.lastPlayed).toLocaleDateString() 
            : 'Never';

        return `📊 Your Game Statistics:\n\n⭐ Level: ${gameStats.level}\n🎯 Total XP: ${gameStats.xp}\n💰 Coins: ${gameStats.coins}\n🎲 Games Played: ${gameStats.gamesPlayed}\n🔥 Daily Streak: ${gameStats.dailyStreak} days\n📅 Last Played: ${lastPlayed}\n\n🏆 Keep playing to level up and earn more coins!`;
    };

    const quickReplies = [
        { text: '🛍️ Products', action: 'products' },
        { text: '🛒 Cart', action: 'cart' },
        { text: '🎮 Games', action: 'games' },
        { text: '💰 My Coins', action: 'coins' },
        { text: '📊 Stats', action: 'stats' }
    ];

    const handleSendMessage = (message = inputMessage) => {
        if (!message.trim()) return;

        // Add user message
        const newUserMessage = {
            type: 'user',
            text: message,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, newUserMessage]);
        setInputMessage('');
        setIsTyping(true);

        // Simulate bot typing and response
        setTimeout(() => {
            const botResponse = getBotResponse(message);
            const newBotMessage = {
                type: 'bot',
                text: botResponse,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            
            setMessages(prev => [...prev, newBotMessage]);
            setIsTyping(false);
        }, 1000);
    };

    const handleQuickReply = (action) => {
        const responseText = quickReplies.find(r => r.action === action)?.text || action;
        handleSendMessage(responseText);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <>
            {/* Chatbot Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full p-4 shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-110 group"
                aria-label="Chat with us"
            >
                {isOpen ? (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        {!isOpen && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        )}
                    </>
                )}
            </button>

            {/* Chatbot Window */}
            {isOpen && (
                <div className={`fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} border animate-slide-up`}>
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                                <span className="text-2xl">🤖</span>
                            </div>
                            <div>
                                <h3 className="font-bold">Shopping Assistant</h3>
                                <div className="flex items-center space-x-1 text-xs">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                    <span>Online</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages */}
                    <div className={`h-96 overflow-y-auto p-4 space-y-4 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                                        message.type === 'user'
                                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                                            : theme === 'dark' 
                                                ? 'bg-gray-800 text-gray-100 shadow-lg' 
                                                : 'bg-white text-gray-800 shadow-md'
                                    }`}
                                >
                                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                                    <span className={`text-xs mt-1 block ${
                                        message.type === 'user' ? 'text-purple-100' : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                                    }`}>
                                        {message.time}
                                    </span>
                                </div>
                            </div>
                        ))}
                        
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className={`${theme === 'dark' ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-800'} rounded-2xl px-4 py-3 shadow-md`}>
                                    <div className="flex space-x-2">
                                        <div className={`w-2 h-2 ${theme === 'dark' ? 'bg-gray-400' : 'bg-gray-400'} rounded-full animate-bounce`}></div>
                                        <div className={`w-2 h-2 ${theme === 'dark' ? 'bg-gray-400' : 'bg-gray-400'} rounded-full animate-bounce`} style={{ animationDelay: '0.2s' }}></div>
                                        <div className={`w-2 h-2 ${theme === 'dark' ? 'bg-gray-400' : 'bg-gray-400'} rounded-full animate-bounce`} style={{ animationDelay: '0.4s' }}></div>
                                    </div>
                                    <span className="text-xs mt-1 block text-gray-500">{t('chatbotTyping')}</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Replies */}
                    <div className={`px-4 py-2 ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'} border-t`}>
                        <div className="flex flex-wrap gap-2">
                            {quickReplies.map((reply, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleQuickReply(reply.action)}
                                    className={`text-xs ${theme === 'dark' ? 'bg-purple-900 text-purple-200 hover:bg-purple-800' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'} px-3 py-1 rounded-full transition-colors`}
                                >
                                    {reply.text}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Input */}
                    <div className={`p-4 ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'} border-t`}>
                        <div className="flex space-x-2">
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder={t('chatbotPlaceholder')}
                                className={`flex-1 px-4 py-2 border ${theme === 'dark' ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900'} rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
                            />
                            <button
                                onClick={() => handleSendMessage()}
                                disabled={!inputMessage.trim()}
                                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full p-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Chatbot;
