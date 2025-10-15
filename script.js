const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 14;
const PLAYER_X = 20;
const AI_X = canvas.width - PADDLE_WIDTH - 20;
const PADDLE_COLOR = "#fff";
const BALL_COLOR = "#f00";
const NET_COLOR = "#fff";
const NET_WIDTH = 4;
const NET_SEGMENT = 25;

// Game state
let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ballX = canvas.width / 2 - BALL_SIZE / 2;
let ballY = canvas.height / 2 - BALL_SIZE / 2;
let ballSpeedX = 5;
let ballSpeedY = 3;
let playerScore = 0;
let aiScore = 0;

// Mouse control for left paddle
canvas.addEventListener('mousemove', function (e) {
    // Get mouse position relative to canvas
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;

    // Clamp paddle within canvas
    if (playerY < 0) playerY = 0;
    if (playerY > canvas.height - PADDLE_HEIGHT) playerY = canvas.height - PADDLE_HEIGHT;
});

// Draw net
function drawNet() {
    ctx.fillStyle = NET_COLOR;
    for (let i = NET_SEGMENT; i < canvas.height - NET_SEGMENT; i += NET_SEGMENT * 2) {
        ctx.fillRect(canvas.width / 2 - NET_WIDTH / 2, i, NET_WIDTH, NET_SEGMENT);
    }
}

// Draw paddles
function drawPaddle(x, y) {
    ctx.fillStyle = PADDLE_COLOR;
    ctx.fillRect(x, y, PADDLE_WIDTH, PADDLE_HEIGHT);
}

// Draw ball
function drawBall(x, y) {
    ctx.fillStyle = BALL_COLOR;
    ctx.fillRect(x, y, BALL_SIZE, BALL_SIZE);
}

// Draw scores
function drawScores() {
    ctx.font = "32px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(playerScore, canvas.width / 4, 50);
    ctx.fillText(aiScore, 3 * canvas.width / 4, 50);
}

// Reset ball after score
function resetBall() {
    ballX = canvas.width / 2 - BALL_SIZE / 2;
    ballY = canvas.height / 2 - BALL_SIZE / 2;
    ballSpeedX = (Math.random() > 0.5 ? 5 : -5);
    ballSpeedY = (Math.random() * 4 - 2); // -2 to 2
}

// Update AI paddle position (simple tracking algorithm)
function updateAI() {
    // Target center of paddle to center of ball
    let aiCenter = aiY + PADDLE_HEIGHT / 2;
    let ballCenter = ballY + BALL_SIZE / 2;

    // Basic AI: move paddle towards ball
    if (aiCenter < ballCenter - 10) {
        aiY += 5;
    } else if (aiCenter > ballCenter + 10) {
        aiY -= 5;
    }

    // Clamp AI paddle within canvas
    if (aiY < 0) aiY = 0;
    if (aiY > canvas.height - PADDLE_HEIGHT) aiY = canvas.height - PADDLE_HEIGHT;
}

// Collision detection
function checkCollision(paddleX, paddleY) {
    // Ball rectangle
    let ballRect = {
        left: ballX,
        right: ballX + BALL_SIZE,
        top: ballY,
        bottom: ballY + BALL_SIZE,
    };
    // Paddle rectangle
    let paddleRect = {
        left: paddleX,
        right: paddleX + PADDLE_WIDTH,
        top: paddleY,
        bottom: paddleY + PADDLE_HEIGHT,
    };

    return (
        ballRect.right > paddleRect.left &&
        ballRect.left < paddleRect.right &&
        ballRect.bottom > paddleRect.top &&
        ballRect.top < paddleRect.bottom
    );
}

// Main game loop
function gameLoop() {
    // Move ball
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Collisions with top/bottom walls
    if (ballY <= 0 || ballY + BALL_SIZE >= canvas.height) {
        ballSpeedY = -ballSpeedY;
        // Clamp ball inside canvas
        if (ballY < 0) ballY = 0;
        if (ballY + BALL_SIZE > canvas.height) ballY = canvas.height - BALL_SIZE;
    }

    // Collision with player paddle
    if (checkCollision(PLAYER_X, playerY) && ballSpeedX < 0) {
        ballSpeedX = -ballSpeedX;
        // Add some spin based on where the ball hits the paddle
        let hitPos = (ballY + BALL_SIZE / 2) - (playerY + PADDLE_HEIGHT / 2);
        ballSpeedY += hitPos * 0.15;
        // Prevent ball from sticking to paddle
        ballX = PLAYER_X + PADDLE_WIDTH;
    }

    // Collision with AI paddle
    if (checkCollision(AI_X, aiY) && ballSpeedX > 0) {
        ballSpeedX = -ballSpeedX;
        let hitPos = (ballY + BALL_SIZE / 2) - (aiY + PADDLE_HEIGHT / 2);
        ballSpeedY += hitPos * 0.15;
        ballX = AI_X - BALL_SIZE;
    }

    // Score for AI (player missed)
    if (ballX < 0) {
        aiScore++;
        resetBall();
    }

    // Score for player (AI missed)
    if (ballX + BALL_SIZE > canvas.width) {
        playerScore++;
        resetBall();
    }

    // Update AI paddle
    updateAI();

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw everything
    drawNet();
    drawScores();
    drawPaddle(PLAYER_X, playerY);
    drawPaddle(AI_X, aiY);
    drawBall(ballX, ballY);

   requestAnimationFrame(gameLoop);

}

// Start game loop
gameLoop();