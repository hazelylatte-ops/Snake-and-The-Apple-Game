const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const gameStatusEl = document.getElementById('gameStatus');
const startBtn = document.getElementById('startBtn');
const gridSizeSelect = document.getElementById('gridSizeSelect');

let gridSize = 20;
let tileCount;
let snake = [];
let direction = {x: 1, y: 0};
let food = {};
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoop;
let countdownInterval;
let isGameOver = false;
let isWin = false;

let currentSpeed = 150;

highScoreEl.textContent = highScore;

function setGridSize(size) {
    gridSize = parseInt(size);
    tileCount = gridSize;
    
    const center = Math.floor(gridSize / 2);
    snake = [
        {x: center, y: center},
        {x: center - 1, y: center},
        {x: center - 2, y: center}
    ];
    
    direction = {x: 1, y: 0};
    score = 0;
    scoreEl.textContent = '0';
    gameRunning = false;
    isGameOver = false;
    isWin = false;
    
    if (gameLoop) clearInterval(gameLoop);
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = null;
    
    generateFood();
    drawGameOnly();
}

function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            break;
        }
    }
}

function drawCountdown(count) {
    ctx.save();
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ddd';
    ctx.font = 'bold 16px "Segoe UI", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('👉 SIAP! 👈', canvas.width/2, canvas.height/2 - 90);
    
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(canvas.width/2, canvas.height/2 - 5, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4ecdc4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(canvas.width/2, canvas.height/2 - 5, 70, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = count === 0 ? '#2ecc71' : '#f39c12';
    ctx.font = 'bold 65px "Segoe UI", monospace';
    ctx.shadowBlur = 10;
    ctx.shadowColor = count === 0 ? '#2ecc71' : '#f39c12';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    let text = count === 0 ? 'GO!' : count.toString();
    ctx.fillText(text, canvas.width/2, canvas.height/2 - 5);
    
    ctx.restore();
}

function drawGameOverPopup() {
    ctx.save();
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 100, canvas.width - 80, 200);
    
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(42, 102, canvas.width - 84, 196);
    
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 28px "Segoe UI", "Courier New", monospace';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#e74c3c';
    ctx.textAlign = 'center';
    ctx.fillText('💀 GAME OVER! 💀', canvas.width/2, 155);
    
    ctx.fillStyle = '#ffaa44';
    ctx.font = '22px "Segoe UI", monospace';
    ctx.fillText(`Skor Akhir: ${score}`, canvas.width/2, 210);
  
    ctx.fillStyle = '#ccc';
    ctx.font = '14px monospace';
    ctx.fillText('Kalah! Ularmu menabrak', canvas.width/2, 250);
    ctx.fillText('dinding atau tubuh sendiri?', canvas.width/2, 275);
    
    ctx.restore();
}

function drawWinPopup() {
    ctx.save();
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#f39c12';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 100, canvas.width - 80, 200);
    
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(42, 102, canvas.width - 84, 196);
    
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 28px "Segoe UI", monospace';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#f39c12';
    ctx.textAlign = 'center';
    ctx.fillText('✨ YOU WIN! ✨', canvas.width/2, 155);
    
    ctx.fillStyle = '#ffaa44';
    ctx.font = '22px monospace';
    ctx.fillText(`Skor Akhir: ${score}`, canvas.width/2, 210);
    
    ctx.fillStyle = '#ccc';
    ctx.font = '14px monospace';
    ctx.fillText('Selamat! Kamu berhasil', canvas.width/2, 250);
    ctx.fillText('memenangkan permainan!', canvas.width/2, 275);
    
    ctx.restore();
}

function drawGameOnly() {
    const cellSize = canvas.width / tileCount;
    
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }
    
    if (food.x !== undefined) {
        drawApple(food.x, food.y, cellSize);
    }
    
    for (let i = 0; i < snake.length; i++) {
        drawSnakeSegment(snake[i], i === 0, cellSize);
    }
}

function draw() {
    drawGameOnly();
    
    if (!gameRunning && !countdownInterval && (isGameOver || isWin)) {
        if (isWin) {
            drawWinPopup();
        } else if (isGameOver) {
            drawGameOverPopup();
        }
    }
}

function drawApple(x, y, cellSize) {
    const size = cellSize - 2;
    const cx = x * cellSize + cellSize/2;
    const cy = y * cellSize + cellSize/2;
    const radius = size/2 - 1;
    
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#e74c3c';
    
    const appleGrad = ctx.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, radius);
    appleGrad.addColorStop(0, '#ff6b6b');
    appleGrad.addColorStop(0.7, '#e74c3c');
    appleGrad.addColorStop(1, '#c0392b');
    ctx.fillStyle = appleGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(cx - 2, cy - radius - 1, 4, 7);
    
    ctx.fillStyle = '#2ecc71';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy - radius - 2, 5, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(cx - 3, cy - 3, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
}

function drawSnakeSegment(segment, isHead, cellSize) {
    const x = segment.x * cellSize;
    const y = segment.y * cellSize;
    const size = cellSize - 2;
    
    let gradient;
    if (isHead) {
        gradient = ctx.createLinearGradient(x, y, x + size, y + size);
        gradient.addColorStop(0, '#6bdb6b');
        gradient.addColorStop(1, '#2ecc71');
    } else {
        gradient = ctx.createLinearGradient(x, y, x + size, y + size);
        gradient.addColorStop(0, '#4ecdc4');
        gradient.addColorStop(1, '#3b9e97');
    }
    
    ctx.fillStyle = gradient;
    ctx.shadowBlur = isHead ? 3 : 1;
    ctx.shadowColor = isHead ? '#6bdb6b' : '#4ecdc4';
    ctx.fillRect(x + 1, y + 1, size - 1, size - 1);
    
    if (isHead && gameRunning) {
        ctx.fillStyle = 'white';
        ctx.shadowBlur = 0;
        
        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
        const eyeOffset = Math.max(4, cellSize / 5);
        const eyeSize = Math.max(3, cellSize / 6);
        
        if (direction.x === 1) {
            leftEyeX = x + size - eyeOffset;
            leftEyeY = y + eyeOffset;
            rightEyeX = x + size - eyeOffset;
            rightEyeY = y + size - eyeOffset;
        } else if (direction.x === -1) {
            leftEyeX = x + eyeOffset;
            leftEyeY = y + eyeOffset;
            rightEyeX = x + eyeOffset;
            rightEyeY = y + size - eyeOffset;
        } else if (direction.y === -1) {
            leftEyeX = x + eyeOffset;
            leftEyeY = y + eyeOffset;
            rightEyeX = x + size - eyeOffset;
            rightEyeY = y + eyeOffset;
        } else {
            leftEyeX = x + eyeOffset;
            leftEyeY = y + size - eyeOffset;
            rightEyeX = x + size - eyeOffset;
            rightEyeY = y + size - eyeOffset;
        }
        
        ctx.beginPath();
        ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.arc(leftEyeX + 1, leftEyeY + 1, eyeSize - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rightEyeX + 1, rightEyeY + 1, eyeSize - 1, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255,100,100,0.4)';
        ctx.beginPath();
        ctx.arc(leftEyeX - 3, leftEyeY + 4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rightEyeX - 3, rightEyeY + 4, 3, 0, Math.PI * 2);
        ctx.fill();
    } else if (isHead && !gameRunning && !countdownInterval && (isGameOver || isWin)) {
        ctx.fillStyle = 'white';
        ctx.shadowBlur = 0;
        
        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
        const eyeOffset = Math.max(4, cellSize / 5);
        
        if (direction.x === 1) {
            leftEyeX = x + size - eyeOffset;
            leftEyeY = y + eyeOffset;
            rightEyeX = x + size - eyeOffset;
            rightEyeY = y + size - eyeOffset;
        } else if (direction.x === -1) {
            leftEyeX = x + eyeOffset;
            leftEyeY = y + eyeOffset;
            rightEyeX = x + eyeOffset;
            rightEyeY = y + size - eyeOffset;
        } else if (direction.y === -1) {
            leftEyeX = x + eyeOffset;
            leftEyeY = y + eyeOffset;
            rightEyeX = x + size - eyeOffset;
            rightEyeY = y + eyeOffset;
        } else {
            leftEyeX = x + eyeOffset;
            leftEyeY = y + size - eyeOffset;
            rightEyeX = x + size - eyeOffset;
            rightEyeY = y + size - eyeOffset;
        }
        
        ctx.beginPath();
        ctx.arc(leftEyeX, leftEyeY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rightEyeX, rightEyeY, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.ellipse(leftEyeX + 1, leftEyeY + 2, 2, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(rightEyeX + 1, rightEyeY + 2, 2, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.shadowBlur = 0;
}

function update() {
    if (!gameRunning) return;
    
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
    
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    let ateFood = false;
    if (head.x === food.x && head.y === food.y) {
        ateFood = true;
        score++;
        scoreEl.textContent = score;
        
        if (score > highScore) {
            highScore = score;
            highScoreEl.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        generateFood();
    }
    
    snake.unshift(head);
    if (!ateFood) {
        snake.pop();
    }
    
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            gameOver();
            return;
        }
    }
    
    if (snake.length === tileCount * tileCount) {
        winGame();
        return;
    }
    
    drawGameOnly();
}

function gameOver() {
    gameRunning = false;
    isGameOver = true;
    isWin = false;
    if (gameLoop) clearInterval(gameLoop);
    gameStatusEl.innerHTML = '💀 GAME OVER! Tekan tombol MULAI GAME untuk bermain lagi! 💀';
    gameStatusEl.style.background = '#f8d7da';
    gameStatusEl.style.color = '#721c24';
    startBtn.disabled = false;
    startBtn.textContent = '🎮 MULAI GAME';
    draw();
}

function winGame() {
    gameRunning = false;
    isGameOver = false;
    isWin = true;
    if (gameLoop) clearInterval(gameLoop);
    gameStatusEl.innerHTML = '🎉 SELAMAT! ANDA MENANG! Tekan MULAI GAME untuk bermain lagi! 🎉';
    gameStatusEl.style.background = '#d4edda';
    gameStatusEl.style.color = '#155724';
    startBtn.disabled = false;
    startBtn.textContent = '🎮 MULAI GAME';
    draw();
}

function resetToInitialDisplay() {
    const center = Math.floor(gridSize / 2);
    snake = [
        {x: center, y: center},
        {x: center - 1, y: center},
        {x: center - 2, y: center}
    ];
    direction = {x: 1, y: 0};
    score = 0;
    scoreEl.textContent = '0';
    gameRunning = false;
    isGameOver = false;
    isWin = false;
    
    if (gameLoop) clearInterval(gameLoop);
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = null;
    
    generateFood();
    drawGameOnly();
    
    gameStatusEl.innerHTML = 'Tekan tombol MULAI GAME untuk bermain!';
    gameStatusEl.style.background = 'rgba(0,0,0,0.5)';
    gameStatusEl.style.color = '#fff';
    startBtn.disabled = false;
    startBtn.textContent = '🎮 MULAI GAME';
}

function startWithCountdown() {
    if (gameRunning) return;
    if (countdownInterval) return;
    
    const center = Math.floor(gridSize / 2);
    snake = [
        {x: center, y: center},
        {x: center - 1, y: center},
        {x: center - 2, y: center}
    ];
    direction = {x: 1, y: 0};
    score = 0;
    scoreEl.textContent = '0';
    isGameOver = false;
    isWin = false;
    gameRunning = false;
    
    if (gameLoop) clearInterval(gameLoop);
    
    generateFood();
    
    let count = 3;
    drawCountdown(count);
    
    countdownInterval = setInterval(() => {
        count--;
        if (count >= 0) {
            drawCountdown(count);
        }
        
        if (count < 0) {
            clearInterval(countdownInterval);
            countdownInterval = null;
            
            gameRunning = true;
            gameStatusEl.innerHTML = '🎮 Game sedang berlangsung! 🎮';
            gameStatusEl.style.background = '#d4edda';
            gameStatusEl.style.color = '#155724';
            startBtn.disabled = true;
            startBtn.textContent = '🎮 BERMAIN...';
            
            if (gameLoop) clearInterval(gameLoop);
            gameLoop = setInterval(update, currentSpeed);
            drawGameOnly();
        }
    }, 1000);
}

function changeDirection(newDir) {
    if (!gameRunning) return;
    
    switch(newDir) {
        case 'UP':
            if (direction.y === 0) direction = {x: 0, y: -1};
            break;
        case 'DOWN':
            if (direction.y === 0) direction = {x: 0, y: 1};
            break;
        case 'LEFT':
            if (direction.x === 0) direction = {x: -1, y: 0};
            break;
        case 'RIGHT':
            if (direction.x === 0) direction = {x: 1, y: 0};
            break;
    }
}

const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

function updateSpeed() {
    currentSpeed = parseInt(speedSlider.value);
    
    if (currentSpeed >= 200) speedValue.textContent = '🐢 Sangat Lambat';
    else if (currentSpeed >= 160) speedValue.textContent = '🚶 Lambat';
    else if (currentSpeed >= 130) speedValue.textContent = '⚡ Normal';
    else if (currentSpeed >= 100) speedValue.textContent = '🏃 Cepat';
    else speedValue.textContent = '💨 Sangat Cepat';
    
    if (gameRunning && !countdownInterval) {
        if (gameLoop) clearInterval(gameLoop);
        gameLoop = setInterval(update, currentSpeed);
    }
}

speedSlider.addEventListener('input', updateSpeed);

gridSizeSelect.addEventListener('change', (e) => {
    setGridSize(e.target.value);
});

startBtn.addEventListener('click', startWithCountdown);

document.querySelectorAll('.dir-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        changeDirection(btn.dataset.dir);
    });
});

document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    switch(e.key) {
        case 'ArrowUp': changeDirection('UP'); break;
        case 'ArrowDown': changeDirection('DOWN'); break;
        case 'ArrowLeft': changeDirection('LEFT'); break;
        case 'ArrowRight': changeDirection('RIGHT'); break;
    }
});

tileCount = gridSize;
resetToInitialDisplay();