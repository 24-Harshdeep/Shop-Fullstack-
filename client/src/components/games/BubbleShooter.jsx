import React, { useState, useEffect, useRef } from 'react';

const BubbleShooter = ({ onComplete, onExit }) => {
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);
    const [movesLeft, setMovesLeft] = useState(20);
    const [gameOver, setGameOver] = useState(false);
    const [combo, setCombo] = useState(0);
    const [particles, setParticles] = useState([]);
    const [showComboText, setShowComboText] = useState(false);
    const [comboTextPos, setComboTextPos] = useState({ x: 0, y: 0 });

    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];
    const DANGER_LINE_Y = 480; // If bubbles go below this, game over

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let bubbles = [];
        const rows = 6;
        const cols = 8;
        const bubbleRadius = 30;
        let animationFrameId = null;
        let particlesList = [];

        // Particle system for explosions
        class Particle {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.color = color;
                this.vx = (Math.random() - 0.5) * 8;
                this.vy = (Math.random() - 0.5) * 8;
                this.life = 1.0;
                this.size = Math.random() * 6 + 3;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.vy += 0.3; // gravity
                this.life -= 0.02;
            }

            draw(ctx) {
                ctx.save();
                ctx.globalAlpha = this.life;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        // Initialize bubbles with proper grid
        for (let row = 0; row < rows; row++) {
            const offset = row % 2 === 0 ? 0 : bubbleRadius;
            for (let col = 0; col < cols; col++) {
                bubbles.push({
                    x: col * bubbleRadius * 2 + bubbleRadius + offset,
                    y: row * bubbleRadius * 2 + bubbleRadius + 30,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    visible: true,
                    row: row,
                    col: col
                });
            }
        }

        let shooter = {
            x: canvas.width / 2,
            y: canvas.height - 50,
            angle: -Math.PI / 2,
            bubble: null
        };

        const createShooterBubble = () => {
            shooter.bubble = {
                x: shooter.x,
                y: shooter.y,
                color: colors[Math.floor(Math.random() * colors.length)],
                dx: 0,
                dy: 0
            };
        };

        createShooterBubble();

        const drawBubble = (x, y, color) => {
            // Outer glow
            ctx.shadowBlur = 15;
            ctx.shadowColor = color;
            
            // Main bubble
            ctx.beginPath();
            ctx.arc(x, y, bubbleRadius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            
            // Shine effect
            const gradient = ctx.createRadialGradient(x - 8, y - 8, 0, x, y, bubbleRadius);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
            gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // Border
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            ctx.shadowBlur = 0;
        };

        const drawShooter = () => {
            ctx.save();
            ctx.translate(shooter.x, shooter.y);
            ctx.rotate(shooter.angle);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -40);
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.restore();
        };

        const drawAimingLine = () => {
            if (!shooter.bubble || shooter.bubble.dx !== 0) return;
            
            ctx.save();
            ctx.setLineDash([10, 5]); // Dashed line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 2;
            
            // Calculate trajectory with bounce
            let x = shooter.x;
            let y = shooter.y;
            let dx = Math.cos(shooter.angle) * 10;
            let dy = Math.sin(shooter.angle) * 10;
            
            ctx.beginPath();
            ctx.moveTo(x, y);
            
            // Draw line with wall bounces
            for (let i = 0; i < 100; i++) {
                x += dx;
                y += dy;
                
                // Wall bounce
                if (x < bubbleRadius || x > canvas.width - bubbleRadius) {
                    dx *= -1;
                    x = x < bubbleRadius ? bubbleRadius : canvas.width - bubbleRadius;
                }
                
                // Stop at top or collision
                if (y < bubbleRadius) {
                    y = bubbleRadius;
                    ctx.lineTo(x, y);
                    break;
                }
                
                // Check collision with bubbles
                let hitBubble = false;
                for (let b of bubbles) {
                    if (b.visible) {
                        const dist = Math.sqrt((b.x - x) ** 2 + (b.y - y) ** 2);
                        if (dist < bubbleRadius * 2) {
                            hitBubble = true;
                            break;
                        }
                    }
                }
                
                if (hitBubble) {
                    ctx.lineTo(x, y);
                    break;
                }
                
                if (i % 2 === 0) {
                    ctx.lineTo(x, y);
                }
            }
            
            ctx.stroke();
            ctx.setLineDash([]); // Reset dash
            ctx.restore();
        };

        const drawDangerLine = () => {
            // Draw red danger line
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
            ctx.lineWidth = 3;
            ctx.setLineDash([15, 10]);
            ctx.beginPath();
            ctx.moveTo(0, DANGER_LINE_Y);
            ctx.lineTo(canvas.width, DANGER_LINE_Y);
            ctx.stroke();
            ctx.setLineDash([]);
            
            // Add warning text
            ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('⚠️ DANGER ZONE ⚠️', canvas.width / 2 - 80, DANGER_LINE_Y - 10);
        };

        const checkCollision = (bubble) => {
            for (let b of bubbles) {
                if (b.visible) {
                    const dx = b.x - bubble.x;
                    const dy = b.y - bubble.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < bubbleRadius * 2) {
                        return b;
                    }
                }
            }
            return null;
        };

        const findMatches = (bubble) => {
            const matches = [bubble];
            const checked = new Set();
            const toCheck = [bubble];

            while (toCheck.length > 0) {
                const current = toCheck.pop();
                if (checked.has(current)) continue;
                checked.add(current);

                for (let b of bubbles) {
                    if (b.visible && b.color === bubble.color && !checked.has(b)) {
                        const dx = b.x - current.x;
                        const dy = b.y - current.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        if (distance < bubbleRadius * 2.5) {
                            matches.push(b);
                            toCheck.push(b);
                        }
                    }
                }
            }

            return matches;
        };

        const findConnectedBubbles = () => {
            // Find all bubbles connected to the top
            const connected = new Set();
            const toCheck = [];
            
            // Start with bubbles in the top row
            bubbles.forEach(bubble => {
                if (bubble.visible && bubble.y < bubbleRadius * 3) {
                    connected.add(bubble);
                    toCheck.push(bubble);
                }
            });
            
            // BFS to find all connected bubbles
            while (toCheck.length > 0) {
                const current = toCheck.shift();
                
                bubbles.forEach(bubble => {
                    if (bubble.visible && !connected.has(bubble)) {
                        const dx = bubble.x - current.x;
                        const dy = bubble.y - current.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        
                        if (distance < bubbleRadius * 2.5) {
                            connected.add(bubble);
                            toCheck.push(bubble);
                        }
                    }
                });
            }
            
            return connected;
        };

        const dropFloatingBubbles = () => {
            const connectedBubbles = findConnectedBubbles();
            let droppedCount = 0;
            
            bubbles.forEach(bubble => {
                if (bubble.visible && !connectedBubbles.has(bubble)) {
                    bubble.visible = false;
                    droppedCount++;
                }
            });
            
            if (droppedCount > 0) {
                const bonusPoints = droppedCount * 20;
                setScore(prev => prev + bonusPoints);
            }
            
            return droppedCount;
        };

        const createExplosion = (x, y, color) => {
            for (let i = 0; i < 15; i++) {
                particlesList.push(new Particle(x, y, color));
            }
        };

        const showComboAnimation = (x, y, comboCount) => {
            setComboTextPos({ x, y });
            setShowComboText(true);
            setTimeout(() => setShowComboText(false), 1000);
        };

        const shoot = () => {
            if (!shooter.bubble || shooter.bubble.dx !== 0) return;

            const speed = 10;
            shooter.bubble.dx = Math.cos(shooter.angle) * speed;
            shooter.bubble.dy = Math.sin(shooter.angle) * speed;
            setMovesLeft(prev => {
                const newMoves = prev - 1;
                if (newMoves === 0) {
                    setTimeout(() => setGameOver(true), 500);
                }
                return newMoves;
            });
        };

        const update = () => {
            if (shooter.bubble && shooter.bubble.dx !== 0) {
                shooter.bubble.x += shooter.bubble.dx;
                shooter.bubble.y += shooter.bubble.dy;

                // Wall collision
                if (shooter.bubble.x < bubbleRadius || shooter.bubble.x > canvas.width - bubbleRadius) {
                    shooter.bubble.dx *= -1;
                }

                // Top collision
                if (shooter.bubble.y < bubbleRadius) {
                    shooter.bubble.y = bubbleRadius;
                    const newBubble = {
                        x: shooter.bubble.x,
                        y: shooter.bubble.y,
                        color: shooter.bubble.color,
                        visible: true
                    };
                    bubbles.push(newBubble);
                    const matches = findMatches(newBubble);
                    
                    if (matches.length >= 3) {
                        // Create explosion particles
                        matches.forEach(m => createExplosion(m.x, m.y, m.color));
                        
                        matches.forEach(m => m.visible = false);
                        const points = matches.length * 10 * (combo + 1);
                        setScore(prev => prev + points);
                        setCombo(prev => prev + 1);
                        
                        // Show combo animation
                        if (combo > 0) {
                            showComboAnimation(newBubble.x, newBubble.y, combo + 1);
                        }
                        
                        // Drop floating bubbles after matches
                        setTimeout(() => {
                            const dropped = dropFloatingBubbles();
                            if (dropped > 0) {
                                console.log(`Dropped ${dropped} floating bubbles!`);
                            }
                        }, 100);
                    } else {
                        setCombo(0);
                    }

                    createShooterBubble();
                    return;
                }

                // Bubble collision
                const collision = checkCollision(shooter.bubble);
                if (collision) {
                    const newBubble = {
                        x: shooter.bubble.x,
                        y: shooter.bubble.y,
                        color: shooter.bubble.color,
                        visible: true
                    };
                    bubbles.push(newBubble);
                    
                    // Check if bubble crossed danger line
                    if (newBubble.y >= DANGER_LINE_Y) {
                        setGameOver(true);
                        return;
                    }
                    
                    const matches = findMatches(newBubble);
                    
                    if (matches.length >= 3) {
                        // Create explosion particles
                        matches.forEach(m => createExplosion(m.x, m.y, m.color));
                        
                        matches.forEach(m => m.visible = false);
                        const points = matches.length * 10 * (combo + 1);
                        setScore(prev => prev + points);
                        setCombo(prev => prev + 1);
                        
                        // Show combo animation
                        if (combo > 0) {
                            showComboAnimation(newBubble.x, newBubble.y, combo + 1);
                        }
                        
                        // Drop floating bubbles after matches
                        setTimeout(() => {
                            const dropped = dropFloatingBubbles();
                            if (dropped > 0) {
                                console.log(`Dropped ${dropped} floating bubbles!`);
                            }
                        }, 100);
                    } else {
                        setCombo(0);
                    }

                    createShooterBubble();
                }
            }
        };

        const draw = () => {
            // Gradient background
            const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            bgGradient.addColorStop(0, '#1e3a8a');
            bgGradient.addColorStop(1, '#3b0764');
            ctx.fillStyle = bgGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw danger line
            drawDangerLine();

            // Draw bubbles
            bubbles.forEach(bubble => {
                if (bubble.visible) {
                    drawBubble(bubble.x, bubble.y, bubble.color);
                }
            });

            // Draw and update particles
            particlesList = particlesList.filter(p => p.life > 0);
            particlesList.forEach(particle => {
                particle.update();
                particle.draw(ctx);
            });

            // Draw aiming line
            drawAimingLine();

            // Draw shooter with glow
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#fbbf24';
            drawShooter();
            ctx.shadowBlur = 0;
            
            if (shooter.bubble) {
                drawBubble(shooter.bubble.x, shooter.bubble.y, shooter.bubble.color);
            }
        };

        const gameLoop = () => {
            update();
            draw();
            
            // Check if any bubble crossed danger line
            const dangerBubbles = bubbles.filter(b => b.visible && b.y >= DANGER_LINE_Y);
            if (dangerBubbles.length > 0) {
                setGameOver(true);
                return;
            }
            
            // Check win condition
            const visibleBubbles = bubbles.filter(b => b.visible);
            if (visibleBubbles.length === 0 && movesLeft > 0) {
                setGameOver(true);
                return;
            }
            
            animationFrameId = requestAnimationFrame(gameLoop);
        };

        // Mouse move handler
        const handleMouseMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            shooter.angle = Math.atan2(mouseY - shooter.y, mouseX - shooter.x);
            if (shooter.angle > -Math.PI / 6) shooter.angle = -Math.PI / 6;
            if (shooter.angle < -Math.PI + Math.PI / 6) shooter.angle = -Math.PI + Math.PI / 6;
        };

        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('click', shoot);

        // Start game loop
        animationFrameId = requestAnimationFrame(gameLoop);

        return () => {
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('click', shoot);
        };
    }, []);

    const handleFinish = () => {
        onComplete(score);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 flex items-center justify-center p-4 animate-gradient relative">
            {/* Combo Text Overlay */}
            {showComboText && (
                <div 
                    className="absolute z-50 text-6xl font-bold text-yellow-300 animate-bounce pointer-events-none"
                    style={{
                        left: `${comboTextPos.x}px`,
                        top: `${comboTextPos.y}px`,
                        textShadow: '0 0 20px rgba(255, 215, 0, 0.8), 0 0 40px rgba(255, 215, 0, 0.6)',
                        animation: 'bounce 0.5s ease-out, fadeOut 1s ease-out'
                    }}
                >
                    🔥 {combo}x COMBO! 🔥
                </div>
            )}

            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border-2 border-white/30 shadow-2xl max-w-3xl w-full transform hover:scale-[1.01] transition-all">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-4xl font-bold text-white flex items-center gap-3 drop-shadow-lg">
                        <span className="text-5xl animate-bounce">🎯</span>
                        Bubble Shooter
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

                <canvas
                    ref={canvasRef}
                    width={600}
                    height={600}
                    className="w-full rounded-2xl border-4 border-white/40 cursor-crosshair shadow-2xl hover:border-yellow-400/60 transition-all"
                />

                <p className="text-white text-center mt-6 text-lg font-semibold drop-shadow-lg bg-white/10 rounded-full py-3 px-6">
                    🖱️ Move mouse to aim · Click to shoot · Match 3+ bubbles<br />
                    <span className="text-red-300 text-sm">⚠️ Don't let bubbles cross the danger line!</span>
                </p>

                {gameOver && (
                    <div className="mt-6 bg-gradient-to-r from-green-500/30 to-emerald-500/30 border-2 border-green-400 rounded-2xl p-8 text-center backdrop-blur-lg animate-pulse-slow shadow-2xl">
                        <h3 className="text-4xl font-bold text-white mb-3 drop-shadow-lg">🎉 Game Over! 🎉</h3>
                        <p className="text-green-100 mb-2 text-xl">Amazing shooting!</p>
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

export default BubbleShooter;
