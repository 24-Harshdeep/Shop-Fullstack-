import React, { useState, useEffect } from 'react';

const MiniQuizGame = ({ onComplete, onExit }) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showResult, setShowResult] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [timeLeft, setTimeLeft] = useState(15);

    const questions = [
        {
            question: "What does 'CPU' stand for?",
            options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Central Processor USB"],
            correct: 0
        },
        {
            question: "Which planet is known as the Red Planet?",
            options: ["Venus", "Jupiter", "Mars", "Saturn"],
            correct: 2
        },
        {
            question: "What is the largest ocean on Earth?",
            options: ["Atlantic", "Indian", "Arctic", "Pacific"],
            correct: 3
        },
        {
            question: "Who painted the Mona Lisa?",
            options: ["Van Gogh", "Leonardo da Vinci", "Picasso", "Michelangelo"],
            correct: 1
        },
        {
            question: "What is the fastest land animal?",
            options: ["Lion", "Cheetah", "Leopard", "Tiger"],
            correct: 1
        },
        {
            question: "What is the capital of Japan?",
            options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
            correct: 2
        },
        {
            question: "How many continents are there?",
            options: ["5", "6", "7", "8"],
            correct: 2
        },
        {
            question: "What is H2O commonly known as?",
            options: ["Oxygen", "Hydrogen", "Water", "Carbon Dioxide"],
            correct: 2
        },
        {
            question: "Which programming language is known for web styling?",
            options: ["Python", "CSS", "Java", "C++"],
            correct: 1
        },
        {
            question: "What is the smallest prime number?",
            options: ["0", "1", "2", "3"],
            correct: 2
        }
    ];

    useEffect(() => {
        if (timeLeft > 0 && !showResult && !gameOver) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0 && !showResult) {
            handleTimeout();
        }
    }, [timeLeft, showResult, gameOver]);

    const handleTimeout = () => {
        setStreak(0);
        setShowResult(true);
        setTimeout(() => nextQuestion(), 2000);
    };

    const handleAnswer = (index) => {
        if (showResult) return;

        setSelectedAnswer(index);
        setShowResult(true);

        const isCorrect = index === questions[currentQuestion].correct;
        if (isCorrect) {
            const timeBonus = timeLeft * 2;
            const streakBonus = streak * 10;
            const points = 50 + timeBonus + streakBonus;
            setScore(prev => prev + points);
            setStreak(prev => prev + 1);
        } else {
            setStreak(0);
        }

        setTimeout(() => nextQuestion(), 2000);
    };

    const nextQuestion = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
            setSelectedAnswer(null);
            setShowResult(false);
            setTimeLeft(15);
        } else {
            setGameOver(true);
        }
    };

    const handleFinish = () => {
        onComplete(score);
    };

    const question = questions[currentQuestion];

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 to-blue-900 flex items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl w-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                        🧠 Mini Quiz
                    </h2>
                    <button onClick={onExit} className="text-white hover:text-red-400 text-2xl">✕</button>
                </div>

                {!gameOver ? (
                    <>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="bg-white/20 rounded-lg p-3 text-center">
                                <div className="text-yellow-400 text-2xl font-bold">{score}</div>
                                <div className="text-white text-sm">Score</div>
                            </div>
                            <div className="bg-white/20 rounded-lg p-3 text-center">
                                <div className="text-blue-400 text-2xl font-bold">{currentQuestion + 1}/{questions.length}</div>
                                <div className="text-white text-sm">Question</div>
                            </div>
                            <div className="bg-white/20 rounded-lg p-3 text-center">
                                <div className={`text-2xl font-bold ${timeLeft < 5 ? 'text-red-400' : 'text-orange-400'}`}>
                                    {timeLeft}s
                                </div>
                                <div className="text-white text-sm">Time Left</div>
                            </div>
                        </div>

                        {streak > 1 && (
                            <div className="bg-orange-500/20 border border-orange-500 rounded-lg p-3 mb-4 text-center">
                                <p className="text-orange-300 font-bold">🔥 {streak} Answer Streak! +{streak * 10} bonus points</p>
                            </div>
                        )}

                        <div className="bg-white/5 rounded-xl p-6 mb-6">
                            <h3 className="text-2xl text-white font-semibold text-center mb-6">
                                {question.question}
                            </h3>
                            <div className="space-y-3">
                                {question.options.map((option, index) => {
                                    let bgColor = 'bg-white/10 hover:bg-white/20';
                                    if (showResult) {
                                        if (index === question.correct) {
                                            bgColor = 'bg-green-500/50 border-green-500';
                                        } else if (index === selectedAnswer) {
                                            bgColor = 'bg-red-500/50 border-red-500';
                                        }
                                    }

                                    return (
                                        <button
                                            key={index}
                                            onClick={() => handleAnswer(index)}
                                            disabled={showResult}
                                            className={`w-full p-4 rounded-lg text-white font-semibold transition-all ${bgColor} ${
                                                !showResult ? 'hover:scale-105' : ''
                                            } border-2 border-transparent`}
                                        >
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {showResult && (
                            <div className={`text-center p-4 rounded-lg ${
                                selectedAnswer === question.correct
                                    ? 'bg-green-500/20 border border-green-500'
                                    : 'bg-red-500/20 border border-red-500'
                            }`}>
                                <p className={`text-xl font-bold ${
                                    selectedAnswer === question.correct ? 'text-green-300' : 'text-red-300'
                                }`}>
                                    {selectedAnswer === question.correct ? '✅ Correct!' : '❌ Wrong!'}
                                </p>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="bg-green-500/20 border border-green-500 rounded-xl p-6 text-center">
                        <h3 className="text-3xl font-bold text-white mb-4">Quiz Complete! 🎉</h3>
                        <p className="text-green-200 text-xl mb-6">
                            Final Score: {score} points
                        </p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleFinish}
                                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg text-lg"
                            >
                                Collect Points
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg text-lg"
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

export default MiniQuizGame;
