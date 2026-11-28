import { CONFIG } from './config.js';
import { createWorld, spawnStep, updateWorld } from './world.js';
import { 
    drawBackground, drawTurkey, drawFarmer, 
    drawHayBale, drawFence, drawMud, drawOven, drawKnife, 
    drawCorn, drawPie, drawFeather 
} from './art.js';

export class Game {
    constructor(canvas, input, soundBank) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.input = input;
        this.soundBank = soundBank;

        this.state = 'title'; // title, playing, paused, caught, escaped
        this.frozen = false;
        this.world = createWorld();

        this.turkey = {
            x: 250,
            y: CONFIG.groundY - 60,
            vy: 0,
            width: 50,
            height: 60,
            ducking: false
        };

        this.farmer = {
            x: 120,
            y: CONFIG.groundY - 100,
            width: 50,
            height: 100
        };

        this.lives = CONFIG.maxLives;
        this.score = 0;
        this.pickupsStreak = 0;

        this.frame = 0;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;

        this.shakeTimer = 0;
        this.shakeIntensity = 0;
        this.redFlashTimer = 0;
        this.spottedTimer = 0;
        this.stageBannerTimer = 0;
        this.stageBannerText = '';
        this.lastStageName = 'Farmyard';

        this.floatingTexts = [];

        this._setupInputCallbacks();
        this._initUIElements();

        window.__game = this;

        this.lastTime = performance.now();
        requestAnimationFrame(this.loop.bind(this));
    }

    _setupInputCallbacks() {
        this.input.onStart = () => {
            if (this.state === 'title') {
                this.start();
            }
        };
        this.input.onRestart = () => {
            if (this.state === 'caught' || this.state === 'escaped') {
                this.restart();
            }
        };
        this.input.onPause = () => {
            if (this.state === 'playing') {
                this.pause();
            } else if (this.state === 'paused') {
                this.resume();
            }
        };
        this.input.onMute = () => {
            const muted = !this.soundBank.muted;
            this.soundBank.setMuted(muted);
            const muteBtn = document.getElementById('mute-btn');
            if (muteBtn) {
                muteBtn.textContent = muted ? 'Unmute' : 'Mute';
            }
        };
    }

    _initUIElements() {
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.start());
        }
        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.restart());
        }
        const resumeBtn = document.getElementById('resume-btn');
        if (resumeBtn) {
            resumeBtn.addEventListener('click', () => this.resume());
        }
        const pauseBtn = document.getElementById('pause-btn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.pause());
        }
    }

    start() {
        this.state = 'playing';
        this.frozen = false;
        this.world = createWorld();
        this.turkey.x = 250;
        this.turkey.y = CONFIG.groundY - 60;
        this.turkey.vy = 0;
        this.turkey.ducking = false;
        this.farmer.x = 100;
        this.lives = CONFIG.maxLives;
        this.score = 0;
        this.pickupsStreak = 0;
        this.floatingTexts = [];
        this.lastStageName = 'Farmyard';

        this._hideAllOverlays();
        const hud = document.getElementById('hud');
        if (hud) hud.classList.remove('hidden');

        this.soundBank.startMusic();
        this.soundBank.gobble();
    }

    pause() {
        if (this.state !== 'playing') return;
        this.state = 'paused';
        const pauseScreen = document.getElementById('pause-screen');
        if (pauseScreen) pauseScreen.classList.remove('hidden');
        this.soundBank.stopMusic();
    }

    resume() {
        if (this.state !== 'paused') return;
        this.state = 'playing';
        const pauseScreen = document.getElementById('pause-screen');
        if (pauseScreen) pauseScreen.classList.add('hidden');
        this.soundBank.startMusic();
    }

    restart() {
        this.start();
    }

    setShotState(shotType) {
        this._hideAllOverlays();
        const hud = document.getElementById('hud');
        const titleScreen = document.getElementById('title-screen');
        const endScreen = document.getElementById('end-screen');

        if (shotType === 'title') {
            this.state = 'title';
            this.frozen = false;
            if (titleScreen) titleScreen.classList.remove('hidden');
            if (hud) hud.classList.add('hidden');
        } else if (shotType === 'play') {
            this.state = 'playing';
            this.frozen = true;
            if (hud) hud.classList.remove('hidden');
            this.world = createWorld();
            this.world.distance = 620; // Barn stage
            this.world.stageName = 'Barn';
            this.lastStageName = 'Barn';
            this.stageBannerTimer = 0;
            this.turkey.x = 300;
            this.turkey.y = CONFIG.groundY - 150;
            this.turkey.vy = -6;
            this.turkey.ducking = false;
            this.farmer.x = 180;
            this.lives = 3;
            this.score = 1240;
            this.world.obstacles = [
                { type: 'hayBale', x: 480, y: CONFIG.groundY - 60, width: 60, height: 60 },
                { type: 'fence', x: 650, y: CONFIG.groundY - 80, width: 50, height: 80 },
                { type: 'knife', x: 850, y: CONFIG.groundY - 130, width: 50, height: 20, rotation: 0.5 }
            ];
            this.world.pickups = [
                { type: 'corn', x: 520, y: CONFIG.groundY - 140, width: 40, height: 40, collected: false },
                { type: 'corn', x: 580, y: CONFIG.groundY - 140, width: 40, height: 40, collected: false },
                { type: 'corn', x: 640, y: CONFIG.groundY - 140, width: 40, height: 40, collected: false }
            ];
        } else if (shotType === 'kitchen') {
            this.state = 'playing';
            this.frozen = true;
            if (hud) hud.classList.remove('hidden');
            this.world = createWorld();
            this.world.distance = 1150; // Kitchen stage
            this.world.stageName = 'Kitchen';
            this.lastStageName = 'Kitchen';
            this.stageBannerTimer = 0;
            this.turkey.x = 250;
            this.turkey.y = CONFIG.groundY - 60;
            this.turkey.vy = 0;
            this.turkey.ducking = false;
            this.farmer.x = 120;
            this.lives = 3;
            this.score = 2580;
            this.world.obstacles = [
                { type: 'oven', x: 600, y: CONFIG.groundY - 90, width: 70, height: 90 },
                { type: 'knife', x: 800, y: CONFIG.groundY - 100, width: 50, height: 20, rotation: 0.4 },
                { type: 'knife', x: 980, y: CONFIG.groundY - 70, width: 50, height: 20, rotation: -0.2 }
            ];
            this.world.pickups = [
                { type: 'corn', x: 450, y: CONFIG.groundY - 120, width: 40, height: 40, collected: false },
                { type: 'corn', x: 530, y: CONFIG.groundY - 140, width: 40, height: 40, collected: false }
            ];
        } else if (shotType === 'caught') {
            this.state = 'caught';
            this.frozen = false;
            if (hud) hud.classList.add('hidden');
            if (endScreen) {
                endScreen.classList.remove('hidden');
                document.getElementById('end-title').textContent = 'Caught!';
                document.getElementById('end-message').textContent = 'The farmer caught you in the barnyard!';
                document.getElementById('final-score').textContent = 'Score: 1250';
                document.getElementById('final-distance').textContent = 'Distance: 620m';
            }
        } else if (shotType === 'escaped') {
            this.state = 'escaped';
            this.frozen = false;
            if (hud) hud.classList.add('hidden');
            if (endScreen) {
                endScreen.classList.remove('hidden');
                document.getElementById('end-title').textContent = 'Escaped!';
                document.getElementById('end-message').textContent = 'You successfully fled to freedom!';
                document.getElementById('final-score').textContent = 'Score: 3450';
                document.getElementById('final-distance').textContent = 'Distance: 1500m';
            }
        }

        if (shotType === 'play' || shotType === 'kitchen') {
            this._updateHUD();
        }
    }

    _hideAllOverlays() {
        const title = document.getElementById('title-screen');
        const pause = document.getElementById('pause-screen');
        const end = document.getElementById('end-screen');
        if (title) title.classList.add('hidden');
        if (pause) pause.classList.add('hidden');
        if (end) end.classList.add('hidden');
    }

    loop(timestamp) {
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        requestAnimationFrame(this.loop.bind(this));
    }

    update(dt) {
        if (this.state !== 'playing') return;
        if (this.frozen) return;

        this.frame++;

        // Timers
        if (this.shakeTimer > 0) this.shakeTimer -= dt;
        if (this.redFlashTimer > 0) this.redFlashTimer -= dt;
        if (this.spottedTimer > 0) this.spottedTimer -= dt;
        if (this.stageBannerTimer > 0) this.stageBannerTimer -= dt;

        // Input buffering & coyote time
        const groundY = CONFIG.groundY;
        const isGrounded = this.turkey.y >= groundY - this.turkey.height;

        if (isGrounded) {
            this.coyoteTimer = 0.12; // coyote window
        } else {
            this.coyoteTimer -= dt;
        }

        if (this.input.consumeJump()) {
            this.jumpBufferTimer = 0.15; // jump buffer window
        } else {
            this.jumpBufferTimer -= dt;
        }

        // Ducking state
        this.turkey.ducking = this.input.duckHeld;
        if (this.turkey.ducking) {
            this.turkey.height = 35;
            this.turkey.width = 70;
        } else {
            this.turkey.height = 60;
            this.turkey.width = 50;
        }

        // Jump execution
        if (this.jumpBufferTimer > 0 && (isGrounded || this.coyoteTimer > 0)) {
            this.turkey.vy = this.turkey.ducking ? CONFIG.duckJumpVelocity : CONFIG.jumpVelocity;
            this.jumpBufferTimer = 0;
            this.coyoteTimer = 0;
            this.soundBank.jumpWhoosh();
            this.soundBank.cluck();
        }

        // Gravity & Vertical movement
        this.turkey.vy += CONFIG.gravity * dt * 60;
        this.turkey.y += this.turkey.vy * dt * 60;

        const currentGroundY = groundY - this.turkey.height;
        if (this.turkey.y >= currentGroundY) {
            this.turkey.y = currentGroundY;
            this.turkey.vy = 0;
        }

        // Update world obstacles & pickups
        spawnStep(this.world, dt);
        updateWorld(this.world, dt);

        // Stage change notification
        if (this.world.stageName !== this.lastStageName) {
            this.lastStageName = this.world.stageName;
            this.stageBannerText = `Entering ${this.lastStageName}!`;
            this.stageBannerTimer = 2.5;
            this.soundBank.gobble();
        }

        // Farmer AI movement
        const targetFarmerX = this.turkey.x - 140;
        if (this.farmer.x < targetFarmerX) {
            this.farmer.x += 0.8 * dt * 60;
        } else if (this.farmer.x > targetFarmerX + 20) {
            this.farmer.x -= 0.5 * dt * 60;
        }

        // Check if farmer is close to turkey -> Spotted banner
        const farmerDist = this.turkey.x - (this.farmer.x + this.farmer.width);
        if (farmerDist < 80) {
            this.spottedTimer = 0.5;
        }

        // Farmer touches turkey -> caught
        const turkeyRect = { x: this.turkey.x, y: this.turkey.y, width: this.turkey.width, height: this.turkey.height };
        const farmerRect = { x: this.farmer.x, y: this.farmer.y, width: this.farmer.width, height: this.farmer.height };
        if (this._checkAABB(turkeyRect, farmerRect)) {
            this._triggerCaught("The farmer caught you!");
            return;
        }

        // Obstacle collisions
        for (let i = this.world.obstacles.length - 1; i >= 0; i--) {
            const obs = this.world.obstacles[i];
            const obsRect = { x: obs.x, y: obs.y, width: obs.width, height: obs.height };

            if (this._checkAABB(turkeyRect, obsRect)) {
                let hitOccurred = true;
                if (obs.type === 'knife' && this.turkey.ducking) {
                    hitOccurred = false; // ducked successfully under knife!
                }

                if (hitOccurred) {
                    this.world.obstacles.splice(i, 1);
                    this.lives--;
                    this.pickupsStreak = 0;
                    this.soundBank.hitSting();
                    this.shakeTimer = 0.35;
                    this.shakeIntensity = 10;
                    this.redFlashTimer = 0.25;

                    this.farmer.x += 50;

                    if (this.lives <= 0) {
                        this._triggerCaught("You ran out of lives!");
                        return;
                    }
                }
            }
        }

        // Pickup collisions
        for (let i = this.world.pickups.length - 1; i >= 0; i--) {
            const p = this.world.pickups[i];
            if (!p.collected) {
                const pRect = { x: p.x, y: p.y, width: p.width, height: p.height };
                if (this._checkAABB(turkeyRect, pRect)) {
                    p.collected = true;
                    const pts = CONFIG.points[p.type] || 50;
                    this.score += pts;
                    this.pickupsStreak++;

                    this.soundBank.cluck();

                    this.floatingTexts.push({
                        x: p.x,
                        y: p.y,
                        text: `+${pts}`,
                        alpha: 1.0,
                        vy: -1.5
                    });

                    if (this.pickupsStreak >= 3) {
                        this.pickupsStreak = 0;
                        this.farmer.x = Math.max(20, this.farmer.x - 90);
                        this.soundBank.gobble();
                        this.floatingTexts.push({
                            x: this.turkey.x,
                            y: this.turkey.y - 40,
                            text: "FARMER FALLS BACK!",
                            alpha: 1.0,
                            vy: -2
                        });
                    }
                }
            }
        }

        // Update floating texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.alpha -= dt * 0.8;
            if (ft.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }

        this.score = Math.floor(this.world.distance) + (this.score - Math.floor(this.world.distance));

        if (this.world.distance >= CONFIG.winDistance) {
            this._triggerEscaped();
            return;
        }

        this._updateHUD();
    }

    _checkAABB(r1, r2) {
        return r1.x < r2.x + r2.width &&
               r1.x + r1.width > r2.x &&
               r1.y < r2.y + r2.height &&
               r1.y + r1.height > r2.y;
    }

    _updateHUD() {
        const scoreEl = document.getElementById('hud-score');
        const distEl = document.getElementById('hud-distance');
        const livesEl = document.getElementById('hud-lives');
        const stageEl = document.getElementById('hud-stage');

        if (scoreEl) scoreEl.textContent = `Score: ${Math.floor(this.score)}`;
        if (distEl) distEl.textContent = `${Math.floor(this.world.distance)} m`;
        if (livesEl) {
            let hearts = '';
            for (let i = 0; i < this.lives; i++) hearts += '❤️';
            livesEl.textContent = hearts;
        }
        if (stageEl) stageEl.textContent = this.world.stageName;
    }

    _triggerCaught(message) {
        this.state = 'caught';
        this.soundBank.stopMusic();
        this.soundBank.caughtFanfare();

        const hud = document.getElementById('hud');
        if (hud) hud.classList.add('hidden');

        const endScreen = document.getElementById('end-screen');
        if (endScreen) {
            endScreen.classList.remove('hidden');
            document.getElementById('end-title').textContent = 'Caught!';
            document.getElementById('end-message').textContent = message;
            document.getElementById('final-score').textContent = `Score: ${Math.floor(this.score)}`;
            document.getElementById('final-distance').textContent = `Distance: ${Math.floor(this.world.distance)}m`;
        }
    }

    _triggerEscaped() {
        this.state = 'escaped';
        this.soundBank.stopMusic();
        this.soundBank.escapedFanfare();

        const hud = document.getElementById('hud');
        if (hud) hud.classList.add('hidden');

        const endScreen = document.getElementById('end-screen');
        if (endScreen) {
            endScreen.classList.remove('hidden');
            document.getElementById('end-title').textContent = 'Escaped!';
            document.getElementById('end-message').textContent = 'You successfully outran the farmer and reached freedom!';
            document.getElementById('final-score').textContent = `Score: ${Math.floor(this.score + 500)}`;
            document.getElementById('final-distance').textContent = `Distance: ${Math.floor(this.world.distance)}m`;
        }
    }

    draw() {
        const { ctx, canvas } = this;
        ctx.save();

        if (this.shakeTimer > 0) {
            const sx = (Math.random() - 0.5) * this.shakeIntensity;
            const sy = (Math.random() - 0.5) * this.shakeIntensity;
            ctx.translate(sx, sy);
        }

        drawBackground(ctx, this.world.stageName, this.world.distance, canvas.width, canvas.height);

        for (const obs of this.world.obstacles) {
            if (obs.type === 'hayBale') {
                drawHayBale(ctx, obs.x, obs.y);
            } else if (obs.type === 'fence') {
                drawFence(ctx, obs.x, obs.y);
            } else if (obs.type === 'mudPuddle') {
                drawMud(ctx, obs.x, obs.y);
            } else if (obs.type === 'oven') {
                drawOven(ctx, obs.x, obs.y, this.frame);
            } else if (obs.type === 'knife') {
                drawKnife(ctx, obs.x, obs.y, obs.rotation || 0);
            }
        }

        for (const p of this.world.pickups) {
            if (!p.collected) {
                if (p.type === 'corn') {
                    drawCorn(ctx, p.x, p.y);
                } else if (p.type === 'pie') {
                    drawPie(ctx, p.x, p.y);
                } else if (p.type === 'feather') {
                    drawFeather(ctx, p.x, p.y);
                }
            }
        }

        drawTurkey(ctx, this.turkey.x, this.turkey.y, this.frame, this.turkey.ducking);
        drawFarmer(ctx, this.farmer.x, this.farmer.y, this.frame);

        for (const ft of this.floatingTexts) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ft.alpha);
            ctx.fillStyle = '#ffd166';
            ctx.font = 'bold 26px sans-serif';
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        }

        if (this.spottedTimer > 0) {
            ctx.save();
            ctx.fillStyle = 'rgba(230, 57, 70, 0.85)';
            ctx.font = 'bold 36px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('⚠️ SPOTTED! FARMER CLOSING IN!', canvas.width / 2, 120);
            ctx.restore();
        }

        if (this.stageBannerTimer > 0) {
            ctx.save();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(canvas.width / 2 - 250, 200, 500, 80);
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 4;
            ctx.strokeRect(canvas.width / 2 - 250, 200, 500, 80);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 32px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.stageBannerText, canvas.width / 2, 240);
            ctx.restore();
        }

        if (this.redFlashTimer > 0) {
            ctx.fillStyle = `rgba(230, 57, 70, ${this.redFlashTimer * 1.5})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.restore();
    }
}
