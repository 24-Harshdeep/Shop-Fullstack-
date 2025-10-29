import React, { useState, useEffect } from 'react';

const Match3Puzzle = ({ onComplete, onExit }) => {
    const [grid, setGrid] = useState([]);
    const [selected, setSelected] = useState(null);
    const [score, setScore] = useState(0);
    const [movesLeft, setMovesLeft] = useState(30);
    const [combo, setCombo] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [isSwapping, setIsSwapping] = useState(false);
    const [animating, setAnimating] = useState(false);
    const [matchingCells, setMatchingCells] = useState([]);
    const [showComboText, setShowComboText] = useState(false);
    const [showShuffleMessage, setShowShuffleMessage] = useState(false);

    const gems = ['💎', '💚', '💙', '💜', '🧡', '💛', '❤️', '🤍'];
    const gridSize = 8;

    // Initialize grid
    useEffect(() => {
        initializeGrid();
    }, []);

    const initializeGrid = () => {
        const newGrid = [];
        for (let i = 0; i < gridSize; i++) {
            const row = [];
            for (let j = 0; j < gridSize; j++) {
                row.push(gems[Math.floor(Math.random() * gems.length)]);
            }
            newGrid.push(row);
        }
        setGrid(newGrid);
    };

    const findMatches = (g) => {
        const matches = [];
        const checked = new Set();

        // Check horizontal matches
        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize - 2; j++) {
                if (g[i][j] && g[i][j] === g[i][j + 1] && g[i][j] === g[i][j + 2]) {
                    for (let k = j; k < j + 3; k++) {
                        const key = `${i},${k}`;
                        if (!checked.has(key)) {
                            matches.push([i, k]);
                            checked.add(key);
                        }
                    }
                }
            }
        }

        // Check vertical matches
        for (let i = 0; i < gridSize - 2; i++) {
            for (let j = 0; j < gridSize; j++) {
                if (g[i][j] && g[i][j] === g[i + 1][j] && g[i][j] === g[i + 2][j]) {
                    for (let k = i; k < i + 3; k++) {
                        const key = `${k},${j}`;
                        if (!checked.has(key)) {
                            matches.push([k, j]);
                            checked.add(key);
                        }
                    }
                }
            }
        }

        return matches;
    };

    // Check if any valid moves are possible on the current board
    const checkPossibleMoves = (g) => {
        // Try swapping each cell with its neighbors
        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize; j++) {
                // Try swapping with right neighbor
                if (j < gridSize - 1) {
                    const testGrid = g.map(row => [...row]);
                    [testGrid[i][j], testGrid[i][j + 1]] = [testGrid[i][j + 1], testGrid[i][j]];
                    if (findMatches(testGrid).length > 0) return true;
                }
                // Try swapping with bottom neighbor
                if (i < gridSize - 1) {
                    const testGrid = g.map(row => [...row]);
                    [testGrid[i][j], testGrid[i + 1][j]] = [testGrid[i + 1][j], testGrid[i][j]];
                    if (findMatches(testGrid).length > 0) return true;
                }
            }
        }
        return false;
    };

    // Shuffle the board when no moves are available
    const shuffleGrid = () => {
        setShowShuffleMessage(true);
        
        setTimeout(() => {
            let newGrid;
            let attempts = 0;
            const maxAttempts = 20;

            // Keep shuffling until we get a board with possible moves
            do {
                newGrid = [];
                const allGems = [];
                
                // Collect all current gems
                for (let i = 0; i < gridSize; i++) {
                    for (let j = 0; j < gridSize; j++) {
                        allGems.push(grid[i][j]);
                    }
                }

                // Fisher-Yates shuffle
                for (let i = allGems.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [allGems[i], allGems[j]] = [allGems[j], allGems[i]];
                }

                // Create new grid from shuffled gems
                for (let i = 0; i < gridSize; i++) {
                    newGrid[i] = [];
                    for (let j = 0; j < gridSize; j++) {
                        newGrid[i][j] = allGems[i * gridSize + j];
                    }
                }

                attempts++;
                if (attempts >= maxAttempts) {
                    // If shuffling fails, create a new grid
                    newGrid = initializeGrid();
                    break;
                }
            } while (!checkPossibleMoves(newGrid));

            setGrid(newGrid);
            setShowShuffleMessage(false);
        }, 1000);
    };

    const processMatches = (currentGrid, matches) => {
        if (matches.length === 0) {
            setCombo(0);
            setAnimating(false);
            return;
        }

        setAnimating(true);
        const newGrid = currentGrid.map(row => [...row]);
        const uniqueMatches = new Set(matches.map(m => `${m[0]},${m[1]}`));
        
        // Highlight matching cells
        setMatchingCells(Array.from(uniqueMatches));
        
        // Remove matched gems
        setTimeout(() => {
            uniqueMatches.forEach(match => {
                const [i, j] = match.split(',').map(Number);
                newGrid[i][j] = null;
            });

            // Calculate points
            const points = uniqueMatches.size * 10 * (combo + 1);
            setScore(prev => prev + points);
            setCombo(prev => prev + 1);
            
            // Show combo animation
            if (combo > 0) {
                setShowComboText(true);
                setTimeout(() => setShowComboText(false), 1000);
            }

            setMatchingCells([]);
        }, 300);

        // Drop gems
        setTimeout(() => {
            for (let j = 0; j < gridSize; j++) {
                let emptyRow = gridSize - 1;
                for (let i = gridSize - 1; i >= 0; i--) {
                    if (newGrid[i][j] !== null) {
                        newGrid[emptyRow][j] = newGrid[i][j];
                        if (emptyRow !== i) newGrid[i][j] = null;
                        emptyRow--;
                    }
                }
            }

            // Fill empty spaces
            for (let i = 0; i < gridSize; i++) {
                for (let j = 0; j < gridSize; j++) {
                    if (newGrid[i][j] === null) {
                        newGrid[i][j] = gems[Math.floor(Math.random() * gems.length)];
                    }
                }
            }

            setGrid(newGrid);

            // Check for new matches after a delay
            setTimeout(() => {
                const newMatches = findMatches(newGrid);
                if (newMatches.length > 0) {
                    processMatches(newGrid, newMatches);
                } else {
                    setAnimating(false);
                    setCombo(0);
                    // Check if there are any possible moves left
                    if (!checkPossibleMoves(newGrid) && movesLeft > 0 && !gameOver) {
                        shuffleGrid();
                    }
                }
            }, 300);
        }, 300);
    };

    const handleCellClick = (i, j) => {
        if (movesLeft <= 0 || gameOver || isSwapping || animating) return;

        if (!selected) {
            setSelected([i, j]);
        } else {
            const [si, sj] = selected;
            
            // Check if adjacent
            const isAdjacent =
                (Math.abs(si - i) === 1 && sj === j) ||
                (Math.abs(sj - j) === 1 && si === i);

            if (isAdjacent) {
                setIsSwapping(true);
                // Swap gems
                const newGrid = grid.map(row => [...row]);
                [newGrid[si][sj], newGrid[i][j]] = [newGrid[i][j], newGrid[si][sj]];
                setGrid(newGrid);
                setMovesLeft(prev => prev - 1);
                
                setTimeout(() => {
                    const matches = findMatches(newGrid);
                    if (matches.length > 0) {
                        processMatches(newGrid, matches);
                    } else {
                        // Swap back if no matches
                        const revertGrid = newGrid.map(row => [...row]);
                        [revertGrid[si][sj], revertGrid[i][j]] = [revertGrid[i][j], revertGrid[si][sj]];
                        setGrid(revertGrid);
                        setCombo(0);
                    }
                    setIsSwapping(false);
                }, 300);
            }
            setSelected(null);
        }
    };

    useEffect(() => {
        if (movesLeft === 0) {
            setGameOver(true);
        }
    }, [movesLeft]);

    const handleFinish = () => {
        onComplete(score);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-900 via-purple-900 to-red-900 flex items-center justify-center p-4 relative">
            {/* Combo Text Overlay */}
            {showComboText && (
                <div className="absolute z-50 top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="text-7xl font-bold text-yellow-300 animate-bounce"
                         style={{
                             textShadow: '0 0 30px rgba(255, 215, 0, 1), 0 0 60px rgba(255, 165, 0, 0.8)',
                             animation: 'bounce 0.5s ease-out'
                         }}>
                        🔥 {combo}x MEGA COMBO! 🔥
                    </div>
                </div>
            )}

            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border-2 border-white/30 shadow-2xl max-w-3xl w-full transform hover:scale-[1.01] transition-all">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-bold text-white flex items-center gap-3 drop-shadow-lg">
                        <span className="text-5xl animate-pulse">💎</span>
                        Match-3 Puzzle
                    </h2>
                    <button 
                        onClick={onExit} 
                        className="text-white hover:text-red-400 text-3xl hover:rotate-90 transition-all duration-300 bg-red-500/20 hover:bg-red-500/40 rounded-full w-12 h-12 flex items-center justify-center"
                    >
                        ✕
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-yellow-500/30 to-orange-500/30 backdrop-blur-sm rounded-xl p-4 text-center border border-yellow-400/50 shadow-lg transform hover:scale-105 transition-all">
                        <div className="text-yellow-300 text-3xl font-bold drop-shadow-lg">{score}</div>
                        <div className="text-yellow-100 text-sm font-semibold">Score</div>
                    </div>
                    <div className="bg-gradient-to-br from-blue-500/30 to-cyan-500/30 backdrop-blur-sm rounded-xl p-4 text-center border border-blue-400/50 shadow-lg transform hover:scale-105 transition-all">
                        <div className="text-blue-300 text-3xl font-bold drop-shadow-lg">{movesLeft}</div>
                        <div className="text-blue-100 text-sm font-semibold">Moves Left</div>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500/30 to-red-500/30 backdrop-blur-sm rounded-xl p-4 text-center border border-orange-400/50 shadow-lg transform hover:scale-105 transition-all">
                        <div className="text-orange-300 text-3xl font-bold drop-shadow-lg">{combo}x</div>
                        <div className="text-orange-100 text-sm font-semibold">Combo</div>
                    </div>
                </div>

                {combo > 1 && (
                    <div className="mb-4 bg-gradient-to-r from-orange-500/30 to-red-500/30 border-2 border-orange-400 rounded-xl p-3 text-center animate-pulse shadow-lg">
                        <p className="text-orange-200 font-bold text-lg">🔥 {combo}x COMBO! Keep it going!</p>
                    </div>
                )}

                {showShuffleMessage && (
                    <div className="mb-4 bg-gradient-to-r from-purple-500/30 to-blue-500/30 border-2 border-purple-400 rounded-xl p-3 text-center animate-bounce shadow-lg">
                        <p className="text-purple-200 font-bold text-lg">🔄 No moves available! Shuffling board...</p>
                    </div>
                )}

                <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 rounded-2xl p-4 mb-6 border-2 border-white/20 shadow-inner">
                    <div className="grid grid-cols-8 gap-2">
                        {grid.map((row, i) =>
                            row.map((gem, j) => {
                                const isMatching = matchingCells.includes(`${i},${j}`);
                                return (
                                    <div
                                        key={`${i}-${j}`}
                                        onClick={() => handleCellClick(i, j)}
                                        className={`aspect-square flex items-center justify-center text-5xl cursor-pointer rounded-xl transition-all duration-300 ${
                                            selected && selected[0] === i && selected[1] === j
                                                ? 'bg-gradient-to-br from-yellow-400 to-orange-400 ring-4 ring-yellow-300 scale-110 shadow-2xl animate-pulse'
                                                : isMatching
                                                ? 'bg-gradient-to-br from-red-500 to-pink-500 scale-125 animate-ping shadow-2xl'
                                                : 'bg-gradient-to-br from-white/20 to-white/10 hover:from-white/30 hover:to-white/20 hover:scale-110 shadow-lg'
                                        } ${isSwapping || animating ? 'pointer-events-none' : ''}`}
                                    >
                                        <span className={`drop-shadow-lg ${isMatching ? 'animate-spin' : ''}`}>{gem}</span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <p className="text-white text-center text-lg font-semibold drop-shadow-lg bg-white/10 rounded-full py-3 px-6">
                    💡 Click two adjacent gems to swap them! Match 3 or more!
                </p>

                {gameOver && (
                    <div className="mt-6 bg-gradient-to-r from-green-500/30 to-emerald-500/30 border-2 border-green-400 rounded-2xl p-8 text-center backdrop-blur-lg animate-pulse-slow shadow-2xl">
                        <h3 className="text-4xl font-bold text-white mb-3 drop-shadow-lg">🎉 Game Over! 🎉</h3>
                        <p className="text-green-100 mb-2 text-xl">Amazing matching skills!</p>
                        <p className="text-green-200 mb-6 text-2xl font-bold">You scored {score} points!</p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleFinish}
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-3 px-8 rounded-xl transform hover:scale-110 transition-all shadow-lg"
                            >
                                💰 Collect Points
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-3 px-8 rounded-xl transform hover:scale-110 transition-all shadow-lg"
                            >
                                🔄 Play Again
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Match3Puzzle;
