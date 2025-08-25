/**
 * Pong Game - Main Logic
 * Author: [Your Name]
 * Date: [Date]
 */

const canvas = document.getElementById('pong-canvas');
if (!canvas) {
    throw new Error('Canvas element with id "pong-canvas" not found.');
}
const ctx = canvas.getContext('2d');

// Canvas dimensions
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Paddle settings
const PADDLE = {
    WIDTH: 12,
    HEIGHT: 80,
    MARGIN: 20,
    SPEED: 6
};

// Ball settings
const BALL = {
    SIZE: 14,
    SPEED: 5
};

// Game state
let leftPaddleY = HEIGHT / 2 - PADDLE.HEIGHT / 2;
let rightPaddleY = HEIGHT / 2 - PADDLE.HEIGHT / 2;
let ballX = WIDTH / 2 - BALL.SIZE / 2;
let ballY = HEIGHT / 2 - BALL.SIZE / 2;
let ballVelX = BALL.SPEED * (Math.random() > 0.5 ? 1 : -1);
let ballVelY = BALL.SPEED * (Math.random() * 2 - 1);
let leftScore = 0;
let rightScore = 0;
let gameRunning = false;
let animationFrameId = null;

// AI difficulty settings
const AI_MODES = {
    easy:   { aiReaction: 18, aiSpeed: 0.22 },
    hard:   { aiReaction: 8,  aiSpeed: 0.55 },
    veryhard: { aiReaction: 2,  aiSpeed: 1.1 }
};
let currentAIMode = 'easy';

/**
 * Handles mouse movement for left paddle control.
 */
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    leftPaddleY = mouseY - PADDLE.HEIGHT / 2;

    // Clamp paddle within bounds
    leftPaddleY = Math.max(0, Math.min(leftPaddleY, HEIGHT - PADDLE.HEIGHT));
});

/**
 * Updates the right paddle position using AI based on selected mode.
 */
function updateRightPaddle() {
    const { aiReaction, aiSpeed } = AI_MODES[currentAIMode];
    const paddleCenter = rightPaddleY + PADDLE.HEIGHT / 2;
    const ballCenter = ballY + BALL.SIZE / 2;
    if (paddleCenter < ballCenter - aiReaction) {
        rightPaddleY += PADDLE.SPEED * aiSpeed;
    } else if (paddleCenter > ballCenter + aiReaction) {
        rightPaddleY -= PADDLE.SPEED * aiSpeed;
    }
    // Clamp AI paddle
    rightPaddleY = Math.max(0, Math.min(rightPaddleY, HEIGHT - PADDLE.HEIGHT));
}

/**
 * Draws all game elements on the canvas.
 */
function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Draw middle dashed line
    ctx.strokeStyle = "#fff";
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = "#fff";
    ctx.fillRect(PADDLE.MARGIN, leftPaddleY, PADDLE.WIDTH, PADDLE.HEIGHT);
    ctx.fillRect(WIDTH - PADDLE.MARGIN - PADDLE.WIDTH, rightPaddleY, PADDLE.WIDTH, PADDLE.HEIGHT);

    // Draw ball
    ctx.beginPath();
    ctx.arc(ballX + BALL.SIZE / 2, ballY + BALL.SIZE / 2, BALL.SIZE / 2, 0, Math.PI * 2);
    ctx.fillStyle = "#0ff";
    ctx.fill();
}

/**
 * Updates ball position and handles collisions.
 */
function updateBall() {
    ballX += ballVelX;
    ballY += ballVelY;

    // Top/bottom wall collision
    if (ballY <= 0) {
        ballY = 0;
        ballVelY *= -1;
    } else if (ballY + BALL.SIZE >= HEIGHT) {
        ballY = HEIGHT - BALL.SIZE;
        ballVelY *= -1;
    }

    // Left paddle collision
    if (
        ballX <= PADDLE.MARGIN + PADDLE.WIDTH &&
        ballY + BALL.SIZE > leftPaddleY &&
        ballY < leftPaddleY + PADDLE.HEIGHT
    ) {
        ballX = PADDLE.MARGIN + PADDLE.WIDTH;
        ballVelX *= -1.1; // Slight speed up
        // Angle based on where it hit the paddle
        const hitPos = ((ballY + BALL.SIZE / 2) - (leftPaddleY + PADDLE.HEIGHT / 2)) / (PADDLE.HEIGHT / 2);
        ballVelY = BALL.SPEED * hitPos;
    }

    // Right paddle collision
    if (
        ballX + BALL.SIZE >= WIDTH - PADDLE.MARGIN - PADDLE.WIDTH &&
        ballY + BALL.SIZE > rightPaddleY &&
        ballY < rightPaddleY + PADDLE.HEIGHT
    ) {
        ballX = WIDTH - PADDLE.MARGIN - PADDLE.WIDTH - BALL.SIZE;
        ballVelX *= -1.1; // Slight speed up
        const hitPos = ((ballY + BALL.SIZE / 2) - (rightPaddleY + PADDLE.HEIGHT / 2)) / (PADDLE.HEIGHT / 2);
        ballVelY = BALL.SPEED * hitPos;
    }

    // Score detection
    if (ballX < 0) {
        rightScore++;
        resetBall(-1);
    } else if (ballX + BALL.SIZE > WIDTH) {
        leftScore++;
        resetBall(1);
    }

    // Update HTML scores
    document.getElementById('left-score').textContent = leftScore;
    document.getElementById('right-score').textContent = rightScore;
}

/**
 * Resets ball position and velocity after a score.
 * @param {number} direction - Ball direction (-1 for left, 1 for right)
 */
function resetBall(direction) {
    ballX = WIDTH / 2 - BALL.SIZE / 2;
    ballY = HEIGHT / 2 - BALL.SIZE / 2;
    ballVelX = BALL.SPEED * direction;
    ballVelY = BALL.SPEED * (Math.random() * 2 - 1);
}

/**
 * Initializes game state.
 */
function initGame() {
    leftPaddleY = HEIGHT / 2 - PADDLE.HEIGHT / 2;
    rightPaddleY = HEIGHT / 2 - PADDLE.HEIGHT / 2;
    ballX = WIDTH / 2 - BALL.SIZE / 2;
    ballY = HEIGHT / 2 - BALL.SIZE / 2;
    ballVelX = BALL.SPEED * (Math.random() > 0.5 ? 1 : -1);
    ballVelY = BALL.SPEED * (Math.random() * 2 - 1);
    leftScore = 0;
    rightScore = 0;
    updateScoreboard();
    draw();
}

/**
 * Updates HTML scores.
 */
function updateScoreboard() {
    document.getElementById('left-score').textContent = leftScore;
    document.getElementById('right-score').textContent = rightScore;
}

/**
 * Main game loop.
 */
function gameLoop() {
    if (!gameRunning) return;
    updateRightPaddle();
    updateBall();
    draw();
    animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Starts the game.
 */
function startGame() {
    if (gameRunning) return;
    gameRunning = true;
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('end-btn').style.display = 'inline-block';
    document.getElementById('restart-btn').style.display = 'inline-block';
    animationFrameId = requestAnimationFrame(gameLoop);
}

/**
 * Ends the game.
 */
function endGame() {
    gameRunning = false;
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    document.getElementById('start-btn').style.display = 'inline-block';
    document.getElementById('end-btn').style.display = 'none';
    document.getElementById('restart-btn').style.display = 'none';
}

/**
 * Restarts the game.
 */
function restartGame() {
    initGame();
    if (!gameRunning) startGame();
}

/**
 * Sets AI mode and restarts game.
 * @param {string} mode - 'easy', 'hard', or 'veryhard'
 */
function setAIMode(mode) {
    if (AI_MODES[mode]) {
        currentAIMode = mode;
        restartGame();
    }
}

// Button event listeners
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('end-btn').addEventListener('click', endGame);
document.getElementById('restart-btn').addEventListener('click', restartGame);
document.getElementById('easy-btn').addEventListener('click', () => setAIMode('easy'));
document.getElementById('hard-btn').addEventListener('click', () => setAIMode('hard'));
document.getElementById('veryhard-btn').addEventListener('click', () => setAIMode('veryhard'));

// Initial setup
initGame();
document.getElementById('start-btn').style.display = 'inline-block';
document.getElementById('end-btn').style.display = 'none';
document.getElementById('restart-btn').style.display = 'none';