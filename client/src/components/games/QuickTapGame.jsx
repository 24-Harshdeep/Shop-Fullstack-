import React, { useState, useEffect, useRef } from 'react';

const QuickTapGame = ({ onComplete, onExit }) => {
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [targets, setTargets] = useState([]);
    const [gameOver, setGameOver] = useState(false);
    const [combo, setCombo] = useState(0);
    const [misses, setMisses] = useState(0);
    const gameAreaRef = useRef(null);

    useEffect(() => {
        if (timeLeft > 0 && !gameOver) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0) {
            setGameOver(true);
        }
    }, [timeLeft, gameOver]);

    useEffect(() => {
        if (timeLeft > 0 && !gameOver) {
            const interval = setInterval(() => {
                addTarget();
            }, 800);
            return () => clearInterval(interval);
        }
    }, [timeLeft, gameOver]);

    const addTarget = () => {
        const types = ['⭐', '💎', '🎯', '💰', '🎁'];
        const newTarget = {
            id: Date.now(),
            x: Math.random() * 80 + 10,
            y: Math.random() * 80 + 10,
            type: types[Math.floor(Math.random() * types.length)],
            value: Math.floor(Math.random() * 20) + 10
        };
        setTargets(prev => [...prev, newTarget]);

        setTimeout(() => {
            setTargets(prev => prev.filter(t => t.id !== newTarget.id));
        }, 1500);
    };

    const handleTargetClick = (target, e) => {
        e.stopPropagation();
        setTargets(prev => prev.filter(t => t.id !== target.id));
        const points = target.value * (combo + 1);
        setScore(prev => prev + points);
        setCombo(prev => prev + 1);
    };

    const handleMiss = () => {
        setCombo(0);
        setMisses(prev => prev + 1);
    };

    const handleFinish = () => {
        onComplete(score);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-900 to-orange-900 flex items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-4xl w-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                        ⚡ Quick Tap
                    </h2>
                    <button onClick={onExit} className="text-white hover:text-red-400 text-2xl">✕</button>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4">
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-yellow-400 text-2xl font-bold">{score}</div>
                        <div className="text-white text-sm">Score</div>
                    </div>
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-blue-400 text-2xl font-bold">{timeLeft}s</div>
                        <div className="text-white text-sm">Time Left</div>
                    </div>
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-orange-400 text-2xl font-bold">{combo}x</div>
                        <div className="text-white text-sm">Combo</div>
                    </div>
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-red-400 text-2xl font-bold">{misses}</div>
                        <div className="text-white text-sm">Misses</div>
                    </div>
                </div>

                <div
                    ref={gameAreaRef}
                    onClick={handleMiss}
                    className="relative bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl h-96 overflow-hidden cursor-crosshair border-4 border-white/30 mb-4"
                >
                    {targets.map(target => (
                        <div
                            key={target.id}
                            onClick={(e) => handleTargetClick(target, e)}
                            className="absolute text-5xl cursor-pointer animate-pulse hover:scale-125 transition-transform"
                            style={{
                                left: `${target.x}%`,
                                top: `${target.y}%`,
                                transform: 'translate(-50%, -50%)'
                            }}
                        >
                            {target.type}
                        </div>
                    ))}
                    {!gameOver && targets.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center text-white text-xl">
                            Get Ready! 🎯
                        </div>
                    )}
                </div>

                <p className="text-white text-center">⚡ Tap the targets as fast as you can!</p>

                {gameOver && (
                    <div className="mt-4 bg-green-500/20 border border-green-500 rounded-xl p-6 text-center">
                        <h3 className="text-2xl font-bold text-white mb-2">Time's Up!</h3>
                        <p className="text-green-200 mb-4">
                            You scored {score} points with {combo} max combo!
                        </p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleFinish}
                                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg"
                            >
                                Collect Points
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg"
                            >
                                Play Again
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuickTapGame;
