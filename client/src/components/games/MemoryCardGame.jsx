import React, { useState, useEffect } from 'react';

const MemoryCardGame = ({ onComplete, onExit }) => {
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [moves, setMoves] = useState(0);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [gameOver, setGameOver] = useState(false);

    const emojis = ['🎮', '🎯', '🎲', '🎪', '🎨', '🎭', '🎺', '🎸'];

    useEffect(() => {
        initializeGame();
    }, []);

    useEffect(() => {
        if (timeLeft > 0 && !gameOver) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0) {
            setGameOver(true);
        }
    }, [timeLeft, gameOver]);

    useEffect(() => {
        if (matched.length === cards.length && cards.length > 0) {
            setGameOver(true);
            const timeBonus = timeLeft * 5;
            setScore(prev => prev + timeBonus);
        }
    }, [matched, cards]);

    const initializeGame = () => {
        const shuffled = [...emojis, ...emojis]
            .sort(() => Math.random() - 0.5)
            .map((emoji, index) => ({ id: index, emoji, flipped: false }));
        setCards(shuffled);
    };

    const handleCardClick = (index) => {
        if (flipped.length === 2 || flipped.includes(index) || matched.includes(index) || gameOver) {
            return;
        }

        const newFlipped = [...flipped, index];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setMoves(prev => prev + 1);
            const [first, second] = newFlipped;

            if (cards[first].emoji === cards[second].emoji) {
                setMatched([...matched, first, second]);
                setScore(prev => prev + 50);
                setFlipped([]);
            } else {
                setTimeout(() => setFlipped([]), 1000);
            }
        }
    };

    const handleFinish = () => {
        onComplete(score);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 to-teal-900 flex items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-3xl w-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                        🃏 Memory Cards
                    </h2>
                    <button onClick={onExit} className="text-white hover:text-red-400 text-2xl">✕</button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-yellow-400 text-2xl font-bold">{score}</div>
                        <div className="text-white text-sm">Score</div>
                    </div>
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-blue-400 text-2xl font-bold">{moves}</div>
                        <div className="text-white text-sm">Moves</div>
                    </div>
                    <div className="bg-white/20 rounded-lg p-3 text-center">
                        <div className="text-orange-400 text-2xl font-bold">{timeLeft}s</div>
                        <div className="text-white text-sm">Time Left</div>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4">
                    {cards.map((card, index) => (
                        <div
                            key={card.id}
                            onClick={() => handleCardClick(index)}
                            className={`aspect-square flex items-center justify-center text-5xl cursor-pointer rounded-xl transition-all transform hover:scale-105 ${
                                flipped.includes(index) || matched.includes(index)
                                    ? 'bg-white/90'
                                    : 'bg-gradient-to-br from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'
                            }`}
                        >
                            {flipped.includes(index) || matched.includes(index) ? card.emoji : '?'}
                        </div>
                    ))}
                </div>

                <p className="text-white text-center">🧠 Find all matching pairs!</p>

                {gameOver && (
                    <div className="mt-4 bg-green-500/20 border border-green-500 rounded-xl p-6 text-center">
                        <h3 className="text-2xl font-bold text-white mb-2">
                            {matched.length === cards.length ? '🎉 Perfect!' : 'Time\'s Up!'}
                        </h3>
                        <p className="text-green-200 mb-4">You scored {score} points in {moves} moves!</p>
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

export default MemoryCardGame;
