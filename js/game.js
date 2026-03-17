// 贪吃蛇游戏主逻辑
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        
        // 游戏配置
        this.gridSize = 15; // 网格大小
        this.tileSize = this.canvas.width / this.gridSize;
        this.speed = 5; // 初始速度 (1-10)
        this.wallCollision = true;
        this.soundEnabled = true;
        
        // 蛇的初始状态
        this.snake = [];
        this.snakeLength = 3;
        this.direction = 'right';
        this.nextDirection = 'right';
        
        // 食物位置
        this.food = { x: 0, y: 0 };
        
        // 分数
        this.score = 0;
        const storedHighScore = localStorage.getItem('snakeHighScore');
        this.highScore = storedHighScore ? parseInt(storedHighScore, 10) : 0;
        
        // 游戏循环
        this.gameLoop = null;
        this.lastUpdateTime = 0;
        this.updateInterval = 1000 / (this.speed * 2); // 根据速度计算更新间隔
        
        // 初始化UI元素
        this.initUI();
        this.initGame();
        this.setupEventListeners();
        this.updateUI();
    }
    
    initUI() {
        // 获取UI元素
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.lengthElement = document.getElementById('length');
        this.finalScoreElement = document.getElementById('final-score');
        this.gameOverElement = document.getElementById('game-over');
        
        // 按钮
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.restartBtn = document.getElementById('restart-btn');
        
        // 设置控件
        this.speedSlider = document.getElementById('speed-slider');
        this.speedValue = document.getElementById('speed-value');
        this.gridSizeSelect = document.getElementById('grid-size');
        this.wallCollisionCheckbox = document.getElementById('wall-collision');
        this.soundCheckbox = document.getElementById('sound-effects');
        
        // 设置初始值
        this.speedSlider.value = this.speed;
        this.updateSpeedDisplay();
        this.gridSizeSelect.value = this.gridSize;
        this.wallCollisionCheckbox.checked = this.wallCollision;
        this.soundCheckbox.checked = this.soundEnabled;
        
        // 更新最高分显示
        this.highScoreElement.textContent = this.highScore;
    }
    
    initGame() {
        // 重置游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        this.score = 0;
        this.snakeLength = 3;
        this.direction = 'right';
        this.nextDirection = 'right';
        
        // 初始化蛇
        this.snake = [];
        const startX = Math.floor(this.gridSize / 3);
        const startY = Math.floor(this.gridSize / 2);
        
        for (let i = 0; i < this.snakeLength; i++) {
            this.snake.push({
                x: startX - i,
                y: startY
            });
        }
        
        // 生成食物
        this.generateFood();
        
        // 隐藏游戏结束界面
        this.gameOverElement.classList.remove('show');
        
        // 绘制初始状态
        this.draw();
    }
    
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning || this.gamePaused) return;
            
            switch(e.key) {
                case 'ArrowUp':
                    if (this.direction !== 'down') this.nextDirection = 'up';
                    break;
                case 'ArrowDown':
                    if (this.direction !== 'up') this.nextDirection = 'down';
                    break;
                case 'ArrowLeft':
                    if (this.direction !== 'right') this.nextDirection = 'left';
                    break;
                case 'ArrowRight':
                    if (this.direction !== 'left') this.nextDirection = 'right';
                    break;
                case ' ':
                    e.preventDefault();
                    this.togglePause();
                    break;
            }
        });
        
        // 按钮事件
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.restartBtn.addEventListener('click', () => this.resetGame());
        
        // 设置变化事件
        this.speedSlider.addEventListener('input', () => {
            this.speed = parseInt(this.speedSlider.value);
            this.updateSpeedDisplay();
            this.updateInterval = 1000 / (this.speed * 2);
        });
        
        this.gridSizeSelect.addEventListener('change', () => {
            this.gridSize = parseInt(this.gridSizeSelect.value);
            this.tileSize = this.canvas.width / this.gridSize;
            this.resetGame();
        });
        
        this.wallCollisionCheckbox.addEventListener('change', () => {
            this.wallCollision = this.wallCollisionCheckbox.checked;
        });
        
        this.soundCheckbox.addEventListener('change', () => {
            this.soundEnabled = this.soundCheckbox.checked;
        });
        
        // 页脚链接
        document.getElementById('github-link').addEventListener('click', (e) => {
            e.preventDefault();
            window.open('https://github.com', '_blank');
        });
        
        document.getElementById('about-link').addEventListener('click', (e) => {
            e.preventDefault();
            alert('贪吃蛇游戏\n使用HTML5 Canvas制作\n© 2023');
        });
    }
    
    updateSpeedDisplay() {
        const speedLabels = ['极慢', '很慢', '慢', '较慢', '中等', '较快', '快', '很快', '极快', '疯狂'];
        this.speedValue.textContent = speedLabels[this.speed - 1] || '中等';
    }
    
    startGame() {
        if (this.gameRunning && !this.gamePaused) return;
        
        if (!this.gameRunning) {
            this.initGame();
            this.gameRunning = true;
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> 重新开始';
        }
        
        if (this.gamePaused) {
            this.togglePause();
        }
        
        this.lastUpdateTime = performance.now();
        this.gameLoop = requestAnimationFrame((timestamp) => this.update(timestamp));
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            cancelAnimationFrame(this.gameLoop);
            this.pauseBtn.innerHTML = '<i class="fas fa-play"></i> 继续';
        } else {
            this.lastUpdateTime = performance.now();
            this.gameLoop = requestAnimationFrame((timestamp) => this.update(timestamp));
            this.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        }
    }
    
    resetGame() {
        cancelAnimationFrame(this.gameLoop);
        this.initGame();
        this.gameRunning = false;
        this.gamePaused = false;
        this.startBtn.innerHTML = '<i class="fas fa-play"></i> 开始游戏';
        this.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        this.updateUI();
    }
    
    update(currentTime) {
        if (!this.gameRunning || this.gamePaused || this.gameOver) return;
        
        const deltaTime = currentTime - this.lastUpdateTime;
        
        if (deltaTime >= this.updateInterval) {
            this.lastUpdateTime = currentTime;
            
            // 更新方向
            this.direction = this.nextDirection;
            
            // 移动蛇
            this.moveSnake();
            
            // 检查碰撞
            if (this.checkCollision()) {
                this.endGame();
                return;
            }
            
            // 检查是否吃到食物
            this.checkFood();
            
            // 绘制游戏
            this.draw();
            
            // 更新UI
            this.updateUI();
        }
        
        this.gameLoop = requestAnimationFrame((timestamp) => this.update(timestamp));
    }
    
    moveSnake() {
        // 获取蛇头位置
        const head = { ...this.snake[0] };
        
        // 根据方向移动蛇头
        switch(this.direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // 添加新的蛇头
        this.snake.unshift(head);
        
        // 如果蛇太长，移除尾部
        if (this.snake.length > this.snakeLength) {
            this.snake.pop();
        }
    }
    
    checkCollision() {
        const head = this.snake[0];
        
        // 检查墙壁碰撞
        if (this.wallCollision) {
            if (head.x < 0 || head.x >= this.gridSize || 
                head.y < 0 || head.y >= this.gridSize) {
                return true;
            }
        } else {
            // 穿墙处理
            if (head.x < 0) head.x = this.gridSize - 1;
            if (head.x >= this.gridSize) head.x = 0;
            if (head.y < 0) head.y = this.gridSize - 1;
            if (head.y >= this.gridSize) head.y = 0;
            
            // 更新蛇头位置
            this.snake[0] = head;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                return true;
            }
        }
        
        return false;
    }
    
    checkFood() {
        const head = this.snake[0];
        
        if (head.x === this.food.x && head.y === this.food.y) {
            // 吃到食物
            this.snakeLength++;
            this.score += 10;
            
            // 每得50分增加速度
            if (this.score % 50 === 0 && this.speed < 10) {
                this.speed++;
                this.speedSlider.value = this.speed;
                this.updateSpeedDisplay();
                this.updateInterval = 1000 / (this.speed * 2);
            }
            
            // 播放音效
            if (this.soundEnabled) {
                this.playEatSound();
            }
            
            // 生成新食物
            this.generateFood();
            
            return true;
        }
        
        return false;
    }
    
    generateFood() {
        let foodPositionValid = false;
        let attempts = 0;
        const maxAttempts = 100;
        
        while (!foodPositionValid && attempts < maxAttempts) {
            this.food = {
                x: Math.floor(Math.random() * this.gridSize),
                y: Math.floor(Math.random() * this.gridSize)
            };
            
            // 检查食物是否在蛇身上
            foodPositionValid = true;
            for (const segment of this.snake) {
                if (segment.x === this.food.x && segment.y === this.food.y) {
                    foodPositionValid = false;
                    break;
                }
            }
            
            attempts++;
        }
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线
        this.drawGrid();
        
        // 绘制食物
        this.drawFood();
        
        // 绘制蛇
        this.drawSnake();
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        // 绘制垂直线
        for (let x = 0; x <= this.gridSize; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.tileSize, 0);
            this.ctx.lineTo(x * this.tileSize, this.canvas.height);
            this.ctx.stroke();
        }
        
        // 绘制水平线
        for (let y = 0; y <= this.gridSize; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.tileSize);
            this.ctx.lineTo(this.canvas.width, y * this.tileSize);
            this.ctx.stroke();
        }
    }
    
    drawFood() {
        const x = this.food.x * this.tileSize;
        const y = this.food.y * this.tileSize;
        
        // 绘制食物（红色圆形）
        this.ctx.fillStyle = '#ff4757';
        this.ctx.beginPath();
        this.ctx.arc(
            x + this.tileSize / 2,
            y + this.tileSize / 2,
            this.tileSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        // 添加发光效果
        this.ctx.shadowColor = '#ff4757';
        this.ctx.shadowBlur = 15;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
        
        // 添加高光
        this.ctx.fillStyle = '#ff6b81';
        this.ctx.beginPath();
        this.ctx.arc(
            x + this.tileSize / 3,
            y + this.tileSize / 3,
            this.tileSize / 6,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }
    
    drawSnake() {
        // 绘制蛇身
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];
            const x = segment.x * this.tileSize;
            const y = segment.y * this.tileSize;
            
            // 蛇头使用不同颜色
            if (i === 0) {
                // 蛇头（绿色）
                this.ctx.fillStyle = '#00ff88';
                this.ctx.shadowColor = '#00ff88';
                this.ctx.shadowBlur = 10;
            } else {
                // 蛇身（渐变绿色）
                const intensity = 1 - (i / this.snake.length) * 0.7;
                this.ctx.fillStyle = `rgb(0, ${Math.floor(255 * intensity)}, ${Math.floor(136 * intensity)})`;
                this.ctx.shadowBlur = 5;
            }
            
            // 绘制圆角矩形
            this.drawRoundedRect(x, y, this.tileSize - 2, this.tileSize - 2, 4);
            this.ctx.fill();
            
            // 重置阴影
            this.ctx.shadowBlur = 0;
            
            // 绘制蛇眼睛（只在蛇头上）
            if (i === 0) {
                this.ctx.fillStyle = '#000';
                
                // 根据方向绘制眼睛
                const eyeSize = this.tileSize / 8;
                let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
                
                switch(this.direction) {
                    case 'right':
                        leftEyeX = x + this.tileSize - eyeSize * 3;
                        leftEyeY = y + this.tileSize / 3;
                        rightEyeX = x + this.tileSize - eyeSize * 3;
                        rightEyeY = y + this.tileSize * 2 / 3;
                        break;
                    case 'left':
                        leftEyeX = x + eyeSize * 3;
                        leftEyeY = y + this.tileSize / 3;
                        rightEyeX = x + eyeSize * 3;
                        rightEyeY = y + this.tileSize * 2 / 3;
                        break;
                    case 'up':
                        leftEyeX = x + this.tileSize / 3;
                        leftEyeY = y + eyeSize * 3;
                        rightEyeX = x + this.tileSize * 2 / 3;
                        rightEyeY = y + eyeSize * 3;
                        break;
                    case 'down':
                        leftEyeX = x + this.tileSize / 3;
                        leftEyeY = y + this.tileSize - eyeSize * 3;
                        rightEyeX = x + this.tileSize * 2 / 3;
                        rightEyeY = y + this.tileSize - eyeSize * 3;
                        break;
                }
                
                this.ctx.beginPath();
                this.ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.beginPath();
                this.ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }
    
    drawRoundedRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }
    
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.lengthElement.textContent = this.snakeLength;
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElement.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
    }
    
    endGame() {
        this.gameOver = true;
        this.gameRunning = false;
        
        // 显示游戏结束界面
        this.finalScoreElement.textContent = this.score;
        this.gameOverElement.classList.add('show');
        
        // 播放游戏结束音效
        if (this.soundEnabled) {
            this.playGameOverSound();
        }
        
        cancelAnimationFrame(this.gameLoop);
    }
    
    playEatSound() {
        // 创建简单的音效
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
            console.log('音效播放失败:', e);
        }
    }
    
    playGameOverSound() {
        // 创建游戏结束音效
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 200;
            oscillator.type = 'sawtooth';
            
            gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
            
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 1);
        } catch (e) {
            console.log('音效播放失败:', e);
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new SnakeGame();
    
    // 添加键盘控制提示
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && game.gameRunning) {
            game.togglePause();
        }
    });
    
    // 添加触摸控制（移动设备）
    let touchStartX = 0;
    let touchStartY = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        e.preventDefault();
    }, { passive: false });
    
    document.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    document.addEventListener('touchend', (e) => {
        if (!game.gameRunning || game.gamePaused) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;
        
        // 忽略太小的滑动
        if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;
        
        // 判断滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0 && game.direction !== 'left') {
                game.nextDirection = 'right';
            } else if (dx < 0 && game.direction !== 'right') {
                game.nextDirection = 'left';
            }
        } else {
            // 垂直滑动
            if (dy > 0 && game.direction !== 'up') {
                game.nextDirection = 'down';
            } else if (dy < 0 && game.direction !== 'down') {
                game.nextDirection = 'up';
            }
        }
        
        e.preventDefault();
    }, { passive: false });
    
    console.log('贪吃蛇游戏已加载完成！');
    console.log('控制方式：');
    console.log('- 方向键：控制蛇的移动');
    console.log('- 空格键：暂停/继续游戏');
    console.log('- ESC键：暂停游戏');
    console.log('- 触摸屏：滑动控制方向');
});