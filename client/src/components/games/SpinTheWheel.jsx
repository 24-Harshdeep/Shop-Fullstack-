import React, { useState, useEffect } from 'react';

const SpinTheWheel = ({ onComplete, onExit }) => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [prize, setPrize] = useState(null);
    const [canSpin, setCanSpin] = useState(true);
    const [nextSpinTime, setNextSpinTime] = useState(null);

    const prizes = [
        { name: '5% OFF', value: 5, color: '#FF6B6B', points: 100 },
        { name: '50 Coins', value: 50, color: '#4ECDC4', points: 500 },
        { name: '10% OFF', value: 10, color: '#45B7D1', points: 200 },
        { name: '100 Coins', value: 100, color: '#FFA07A', points: 1000 },
        { name: '15% OFF', value: 15, color: '#98D8C8', points: 300 },
        { name: 'Free Ship', value: 0, color: '#F7DC6F', points: 250 },
        { name: '20% OFF', value: 20, color: '#C39BD3', points: 400 },
        { name: '200 Coins', value: 200, color: '#82E0AA', points: 2000 },
    ];

    useEffect(() => {
        checkLastSpin();
    }, []);

    const checkLastSpin = () => {
        const lastSpin = localStorage.getItem('lastSpinDate');
        if (lastSpin) {
            const lastDate = new Date(lastSpin);
            const now = new Date();
            const hoursDiff = (now - lastDate) / (1000 * 60 * 60);
            
            if (hoursDiff < 24) {
                setCanSpin(false);
                const nextSpin = new Date(lastDate.getTime() + 24 * 60 * 60 * 1000);
                setNextSpinTime(nextSpin);
            }
        }
    };

    const spinWheel = () => {
        if (!canSpin || isSpinning) return;

        setIsSpinning(true);
        
        // Random prize selection
        const randomIndex = Math.floor(Math.random() * prizes.length);
        const selectedPrize = prizes[randomIndex];
        
        // Calculate rotation
        const segmentAngle = 360 / prizes.length;
        const targetRotation = 360 * 5 + (randomIndex * segmentAngle) + (segmentAngle / 2);
        
        setRotation(targetRotation);

        // After spin animation
        setTimeout(() => {
            setIsSpinning(false);
            setPrize(selectedPrize);
            setCanSpin(false);
            
            // Save spin date
            localStorage.setItem('lastSpinDate', new Date().toISOString());
            const nextSpin = new Date();
            nextSpin.setHours(nextSpin.getHours() + 24);
            setNextSpinTime(nextSpin);
        }, 5000);
    };

    const handleCollect = () => {
        if (prize) {
            onComplete(prize.points);
        }
    };

    const getTimeUntilNextSpin = () => {
        if (!nextSpinTime) return '';
        const now = new Date();
        const diff = nextSpinTime - now;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute w-96 h-96 bg-yellow-500/20 rounded-full blur-3xl animate-blob top-0 left-0"></div>
                <div className="absolute w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-blob animation-delay-2000 bottom-0 right-0"></div>
                <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-blob animation-delay-4000 top-1/2 left-1/2"></div>
            </div>

            <div className="relative z-10 bg-white/10 backdrop-blur-xl rounded-3xl p-8 border-2 border-white/30 shadow-2xl max-w-4xl w-full">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-5xl font-bold text-white flex items-center gap-3 drop-shadow-2xl">
                        <span className="text-6xl animate-spin-slow">🎡</span>
                        Spin The Wheel
                    </h2>
                    <button 
                        onClick={onExit} 
                        className="text-white hover:text-red-400 text-3xl hover:rotate-90 transition-all duration-300 bg-red-500/20 hover:bg-red-500/40 rounded-full w-12 h-12 flex items-center justify-center"
                    >
                        ✕
                    </button>
                </div>

                {!canSpin && !prize && (
                    <div className="mb-8 bg-gradient-to-r from-orange-500/30 to-red-500/30 border-2 border-orange-400 rounded-2xl p-6 text-center animate-pulse shadow-lg">
                        <h3 className="text-2xl font-bold text-white mb-2">⏰ Come Back Later!</h3>
                        <p className="text-orange-200 text-lg">Next spin available in: <span className="font-bold text-yellow-300">{getTimeUntilNextSpin()}</span></p>
                        <p className="text-orange-100 text-sm mt-2">You can spin once every 24 hours! 🎁</p>
                    </div>
                )}

                {/* Wheel Container */}
                <div className="relative flex justify-center items-center my-12">
                    {/* Pointer */}
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-8 z-20">
                        <div className="text-6xl drop-shadow-2xl animate-bounce-slow">👇</div>
                    </div>

                    {/* Wheel */}
                    <div className="relative">
                        <svg
                            width="400"
                            height="400"
                            viewBox="0 0 400 400"
                            className="drop-shadow-2xl"
                            style={{
                                transform: `rotate(${rotation}deg)`,
                                transition: isSpinning ? 'transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none'
                            }}
                        >
                            {prizes.map((item, index) => {
                                const segmentAngle = 360 / prizes.length;
                                const startAngle = index * segmentAngle - 90;
                                const endAngle = startAngle + segmentAngle;
                                
                                const startRad = (startAngle * Math.PI) / 180;
                                const endRad = (endAngle * Math.PI) / 180;
                                
                                const x1 = 200 + 180 * Math.cos(startRad);
                                const y1 = 200 + 180 * Math.sin(startRad);
                                const x2 = 200 + 180 * Math.cos(endRad);
                                const y2 = 200 + 180 * Math.sin(endRad);
                                
                                const midAngle = (startAngle + endAngle) / 2;
                                const textRad = (midAngle * Math.PI) / 180;
                                const textX = 200 + 120 * Math.cos(textRad);
                                const textY = 200 + 120 * Math.sin(textRad);

                                return (
                                    <g key={index}>
                                        <path
                                            d={`M 200 200 L ${x1} ${y1} A 180 180 0 0 1 ${x2} ${y2} Z`}
                                            fill={item.color}
                                            stroke="#fff"
                                            strokeWidth="3"
                                        />
                                        <text
                                            x={textX}
                                            y={textY}
                                            fill="white"
                                            fontSize="20"
                                            fontWeight="bold"
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            transform={`rotate(${midAngle + 90}, ${textX}, ${textY})`}
                                            style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
                                        >
                                            {item.name}
                                        </text>
                                    </g>
                                );
                            })}
                            {/* Center circle */}
                            <circle cx="200" cy="200" r="30" fill="#fff" stroke="#333" strokeWidth="4" />
                            <text x="200" y="210" fill="#333" fontSize="24" fontWeight="bold" textAnchor="middle">🎯</text>
                        </svg>
                    </div>
                </div>

                {/* Spin Button */}
                {canSpin && !prize && (
                    <div className="text-center">
                        <button
                            onClick={spinWheel}
                            disabled={!canSpin || isSpinning}
                            className={`text-2xl font-bold py-6 px-16 rounded-2xl shadow-2xl transform transition-all ${
                                canSpin && !isSpinning
                                    ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 hover:scale-110 text-white animate-pulse-slow'
                                    : 'bg-gray-500 text-gray-300 cursor-not-allowed'
                            }`}
                        >
                            {isSpinning ? '🌀 SPINNING...' : '🎯 SPIN NOW!'}
                        </button>
                        <p className="text-white mt-4 text-lg">🎁 Free Daily Spin! Win amazing rewards!</p>
                    </div>
                )}

                {/* Prize Display */}
                {prize && (
                    <div className="mt-8 bg-gradient-to-r from-green-500/30 to-emerald-500/30 border-2 border-green-400 rounded-2xl p-8 text-center backdrop-blur-lg shadow-2xl animate-bounce-in">
                        <h3 className="text-5xl font-bold text-white mb-4 drop-shadow-lg animate-pulse">🎊 CONGRATULATIONS! 🎊</h3>
                        <div 
                            className="text-7xl font-black mb-4 drop-shadow-2xl"
                            style={{ color: prize.color }}
                        >
                            {prize.name}
                        </div>
                        <p className="text-green-100 text-2xl mb-2">You've won an amazing prize!</p>
                        <p className="text-yellow-300 text-3xl font-bold mb-6">+{prize.points} Points</p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleCollect}
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold text-xl py-4 px-12 rounded-xl transform hover:scale-110 transition-all shadow-lg"
                            >
                                💰 Collect Reward
                            </button>
                        </div>
                        <p className="text-white mt-6 text-sm">Come back tomorrow for another spin! 🎡</p>
                    </div>
                )}

                {/* Info Box */}
                <div className="mt-8 bg-white/10 rounded-2xl p-6 border border-white/20">
                    <h4 className="text-white font-bold text-xl mb-3 flex items-center gap-2">
                        ℹ️ How It Works
                    </h4>
                    <ul className="text-white space-y-2 text-sm">
                        <li>• 🎁 Spin the wheel once every 24 hours</li>
                        <li>• 🎯 Win discounts, coins, or free shipping</li>
                        <li>• 💰 Points are automatically added to your account</li>
                        <li>• 🔄 Come back tomorrow for another chance!</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default SpinTheWheel;
