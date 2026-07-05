// 游戏变量
let canvas, ctx;
let player;
let enemies = [];
let bullets = [];
let enemyBullets = [];
let keys = {};
let gameRunning = false;
let gameOver = false;
let score = 0;
let enemyCount = 5;

// 游戏元素类
class Tank {
    constructor(x, y, width, height, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = isPlayer ? 5 : 2;
        this.direction = isPlayer ? 'up' : 'down';
        this.isPlayer = isPlayer;
        this.health = 1;
    }

    draw() {
        ctx.fillStyle = this.color;

        // 绘制坦克主体
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制炮管
        ctx.fillStyle = '#333';
        switch(this.direction) {
            case 'up':
                ctx.fillRect(this.x + this.width/2 - 2, this.y - 10, 4, 10);
                break;
            case 'down':
                ctx.fillRect(this.x + this.width/2 - 2, this.y + this.height, 4, 10);
                break;
            case 'left':
                ctx.fillRect(this.x - 10, this.y + this.height/2 - 2, 10, 4);
                break;
            case 'right':
                ctx.fillRect(this.x + this.width, this.y + this.height/2 - 2, 10, 4);
                break;
        }
    }

    move(direction) {
        this.direction = direction;
        switch(direction) {
            case 'up':
                if (this.y > 0) this.y -= this.speed;
                break;
            case 'down':
                if (this.y < canvas.height - this.height) this.y += this.speed;
                break;
            case 'left':
                if (this.x > 0) this.x -= this.speed;
                break;
            case 'right':
                if (this.x < canvas.width - this.width) this.x += this.speed;
                break;
        }
    }

    shoot() {
        let bulletX, bulletY, bulletDirection;
        switch(this.direction) {
            case 'up':
                bulletX = this.x + this.width/2 - 2;
                bulletY = this.y;
                bulletDirection = 'up';
                break;
            case 'down':
                bulletX = this.x + this.width/2 - 2;
                bulletY = this.y + this.height;
                bulletDirection = 'down';
                break;
            case 'left':
                bulletX = this.x;
                bulletY = this.y + this.height/2 - 2;
                bulletDirection = 'left';
                break;
            case 'right':
                bulletX = this.x + this.width;
                bulletY = this.y + this.height/2 - 2;
                bulletDirection = 'right';
                break;
        }

        if (this.isPlayer) {
            bullets.push(new Bullet(bulletX, bulletY, bulletDirection));
        } else {
            enemyBullets.push(new Bullet(bulletX, bulletY, bulletDirection, false));
        }
    }
}

class Bullet {
    constructor(x, y, direction, isPlayerBullet = true) {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 4;
        this.direction = direction;
        this.speed = 7;
        this.isPlayerBullet = isPlayerBullet;
        this.color = isPlayerBullet ? '#00F' : '#F00';
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    move() {
        switch(this.direction) {
            case 'up':
                this.y -= this.speed;
                break;
            case 'down':
                this.y += this.speed;
                break;
            case 'left':
                this.x -= this.speed;
                break;
            case 'right':
                this.x += this.speed;
                break;
        }
    }

    isOffScreen() {
        return this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height;
    }
}

// 初始化游戏
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    // 创建玩家坦克
    player = new Tank(canvas.width/2 - 20, canvas.height - 60, 40, 40, '#00F', true);

    // 创建敌人坦克
    createEnemies();

    // 添加事件监听器
    window.addEventListener('keydown', (e) => {
        keys[e.key] = true;
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });

    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
}

function createEnemies() {
    enemies = [];
    for (let i = 0; i < enemyCount; i++) {
        // 随机生成敌人位置，确保不在玩家区域
        let x, y;
        do {
            x = Math.random() * (canvas.width - 40);
            y = Math.random() * (canvas.height / 2 - 40);
        } while (Math.abs(x - player.x) < 100 && Math.abs(y - player.y) < 100);

        enemies.push(new Tank(x, y, 40, 40, '#F00'));
    }
    updateEnemyCount();
}

function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gameOver = false;
        animate();
    }
}

function togglePause() {
    gameRunning = !gameRunning;
    if (gameRunning) {
        animate();
    }
}

function update() {
    if (!gameRunning || gameOver) return;

    // 玩家移动
    if (keys['w'] || keys['W']) player.move('up');
    if (keys['s'] || keys['S']) player.move('down');
    if (keys['a'] || keys['A']) player.move('left');
    if (keys['d'] || keys['D']) player.move('right');

    // 玩家射击
    if (keys[' ']) {
        // 添加一个延迟以避免连续射击
        if (!player.lastShotTime || Date.now() - player.lastShotTime > 300) {
            player.shoot();
            player.lastShotTime = Date.now();
        }
    }

    // 移动子弹
    bullets = bullets.filter(bullet => {
        bullet.move();
        return !bullet.isOffScreen();
    });

    enemyBullets = enemyBullets.filter(bullet => {
        bullet.move();
        return !bullet.isOffScreen();
    });

    // 敌人AI
    enemies.forEach(enemy => {
        // 随机移动和射击
        if (Math.random() < 0.02) {
            const directions = ['up', 'down', 'left', 'right'];
            enemy.move(directions[Math.floor(Math.random() * directions.length)]);
        }

        if (Math.random() < 0.01) {
            enemy.shoot();
        }
    });

    // 检查子弹碰撞
    checkCollisions();

    // 检查游戏结束条件
    if (enemies.length === 0) {
        // 生成新一波敌人
        enemyCount += 2;
        createEnemies();
        score += 100; // 奖励分数
        updateScore();
    }
}

function checkCollisions() {
    // 检查玩家子弹击中敌人
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (isColliding(bullets[i], enemies[j])) {
                // 删除子弹和敌人
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 10;
                updateScore();
                updateEnemyCount();
                break;
            }
        }
    }

    // 检查敌人子弹击中玩家
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        if (isColliding(enemyBullets[i], player)) {
            // 玩家被击中
            gameOver = true;
            alert('游戏结束！您的最终分数是：' + score);
            break;
        }
    }

    // 检查敌人与玩家碰撞
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (isColliding(enemies[i], player)) {
            gameOver = true;
            alert('游戏结束！您的最终分数是：' + score);
            break;
        }
    }
}

function isColliding(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

function draw() {
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制玩家
    player.draw();

    // 绘制敌人
    enemies.forEach(enemy => enemy.draw());

    // 绘制玩家子弹
    bullets.forEach(bullet => bullet.draw());

    // 绘制敌人子弹
    enemyBullets.forEach(bullet => bullet.draw());
}

function updateScore() {
    document.getElementById('player-score').textContent = score;
}

function updateEnemyCount() {
    document.getElementById('enemy-count').textContent = enemies.length;
}

function animate() {
    if (!gameRunning) return;

    update();
    draw();

    requestAnimationFrame(() => {
        if (gameRunning) animate();
    });
}

// 启动游戏
window.onload = initGame;