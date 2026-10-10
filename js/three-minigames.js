'use strict';

class BaseMiniGame {
    constructor(engine) {
        this.engine = engine;
        this.isActive = false;
        this.score = 0;
        this.combo = 0;
    }

    start() {
        this.isActive = true;
        this.score = 0;
        this.combo = 0;
    }

    update() {}

    stop() {
        this.isActive = false;
    }

    onPointerDown(mouse, raycaster) {}

    onKeyDown(key) {}
}

class BugHunterGame extends BaseMiniGame {
    constructor(engine) {
        super(engine);
        this.bugObjects = [];
        this.colors = [0xef4444, 0xf59e0b, 0x8b5cf6, 0x06b6d4, 0xec4899];
    }

    start() {
        super.start();
        this.bugObjects = [];
        for (let i = 0; i < 5; i++) this.spawnBug();
    }

    spawnBug() {
        if (!this.isActive) return;
        const geometries = [
            new THREE.IcosahedronGeometry(0.7, 0),
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.TorusGeometry(0.6, 0.25, 12, 24),
            new THREE.OctahedronGeometry(0.8, 0)
        ];
        const geom = geometries[Math.floor(Math.random() * geometries.length)];
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];

        const mat = new THREE.MeshStandardMaterial({
            color: color,
            wireframe: Math.random() > 0.4,
            roughness: 0.3,
            metalness: 0.8
        });

        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.x = (Math.random() - 0.5) * 10;
        mesh.position.y = (Math.random() - 0.5) * 6;
        mesh.position.z = (Math.random() - 0.5) * 3;

        mesh.userData = {
            rotX: (Math.random() - 0.5) * 0.05,
            rotY: (Math.random() - 0.5) * 0.05,
            vx: (Math.random() - 0.5) * 0.03,
            vy: (Math.random() - 0.5) * 0.03
        };

        this.engine.scene.add(mesh);
        this.bugObjects.push(mesh);
    }

    update() {
        this.bugObjects.forEach(mesh => {
            mesh.rotation.x += mesh.userData.rotX;
            mesh.rotation.y += mesh.userData.rotY;
            mesh.position.x += mesh.userData.vx;
            mesh.position.y += mesh.userData.vy;
            if (Math.abs(mesh.position.x) > 5) mesh.userData.vx *= -1;
            if (Math.abs(mesh.position.y) > 3) mesh.userData.vy *= -1;
        });

        if (this.bugObjects.length < 8 && Math.random() < 0.03) {
            this.spawnBug();
        }
    }

    onPointerDown(mouse, raycaster) {
        if (!this.isActive) return;
        raycaster.setFromCamera(mouse, this.engine.camera);
        const intersects = raycaster.intersectObjects(this.bugObjects);

        if (intersects.length > 0) {
            const hit = intersects[0].object;
            this.engine.createExplosion(hit.position, hit.material.color);
            this.engine.scene.remove(hit);
            this.bugObjects = this.bugObjects.filter(b => b !== hit);
            this.score += 100;
            this.engine.notifyScore(this.score, this.combo);
            this.engine.rewardProgressBonus(500);
        }
    }

    stop() {
        super.stop();
        this.bugObjects.forEach(b => this.engine.scene.remove(b));
        this.bugObjects = [];
    }
}

class CyberTerminalGame extends BaseMiniGame {
    constructor(engine) {
        super(engine);
        this.currentTarget = '';
        this.challenges = [
            'sudo decode-repair --force',
            'kill -9 process_corruption',
            'git restore system_core.decodex',
            'curl -X POST /api/clear_malus',
            'chmod 777 firewall_override',
            'grep -v "ABSENCE" assiduite.log',
            'docker restart intranet_prod',
            'ssh root@ecole-decode.fr'
        ];
    }

    start() {
        super.start();
        this.setupCyberTunnel();
        const log = document.getElementById('terminal-log');
        if (log) log.innerHTML = '<div style="color:#10b981;">[CONNEXION ÉTABLIE AVEC LE SERVEUR INTRANET]</div>';
        this.nextChallenge();

        const input = document.getElementById('terminal-input');
        if (input) {
            input.onkeydown = (e) => {
                if (e.key === 'Enter') {
                    if (input.value.trim() === this.currentTarget) {
                        this.score += 200;
                        this.combo++;
                        this.engine.notifyScore(this.score, this.combo);
                        this.engine.rewardProgressBonus(1000);
                        this.engine.showFeedback('COMMANDE VALIDÉE !', '#10b981');
                        this.nextChallenge();
                    } else {
                        this.combo = 0;
                        this.engine.notifyScore(this.score, this.combo);
                        this.engine.showFeedback('COMMANDE ERRONÉE !', '#ef4444');
                    }
                }
            };
        }
    }

    setupCyberTunnel() {
        const gridGeom = new THREE.PlaneGeometry(30, 60, 24, 48);
        const gridMat = new THREE.MeshBasicMaterial({
            color: 0x6C63FF,
            wireframe: true,
            transparent: true,
            opacity: 0.35
        });
        const gridFloor = new THREE.Mesh(gridGeom, gridMat);
        gridFloor.rotation.x = -Math.PI / 2;
        gridFloor.position.y = -3;
        this.engine.scene.add(gridFloor);

        const gridCeil = new THREE.Mesh(gridGeom, gridMat);
        gridCeil.rotation.x = Math.PI / 2;
        gridCeil.position.y = 3;
        this.engine.scene.add(gridCeil);
    }

    nextChallenge() {
        this.currentTarget = this.challenges[Math.floor(Math.random() * this.challenges.length)];
        const log = document.getElementById('terminal-log');
        const input = document.getElementById('terminal-input');
        if (log) {
            log.innerHTML += `<div style="color:#ef4444;margin-top:6px;">[ANOMALIE] Tapez immédiatement la commande :</div><div style="color:#fde047;font-weight:700;">&gt; ${this.currentTarget}</div>`;
            log.scrollTop = log.scrollHeight;
        }
        if (input) {
            input.value = '';
            input.focus();
        }
    }
}

class RhythmRunnerGame extends BaseMiniGame {
    constructor(engine) {
        super(engine);
        this.notes = [];
        this.keys = ['D', 'F', 'J', 'K'];
        this.colors = [0x38bdf8, 0x818cf8, 0xc084fc, 0xf472b6];
    }

    start() {
        super.start();
        this.notes = [];
        this.setupRhythmGrid();
    }

    setupRhythmGrid() {
        const gridGeom = new THREE.PlaneGeometry(12, 20, 8, 16);
        const gridMat = new THREE.MeshBasicMaterial({
            color: 0x312e81,
            wireframe: true,
            transparent: true,
            opacity: 0.4
        });
        const grid = new THREE.Mesh(gridGeom, gridMat);
        grid.position.z = -1;
        grid.position.y = 0;
        this.engine.scene.add(grid);
    }

    spawnNote() {
        if (!this.isActive) return;
        const laneIndex = Math.floor(Math.random() * 4);
        const geom = new THREE.BoxGeometry(1.2, 0.4, 0.4);
        const mat = new THREE.MeshStandardMaterial({
            color: this.colors[laneIndex],
            emissive: this.colors[laneIndex],
            emissiveIntensity: 0.6
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.x = (laneIndex - 1.5) * 1.8;
        mesh.position.y = 4.5;
        mesh.position.z = 0;
        mesh.userData = { lane: laneIndex, key: this.keys[laneIndex] };

        this.engine.scene.add(mesh);
        this.notes.push(mesh);
    }

    update() {
        this.notes.forEach(note => {
            note.position.y -= 0.08;
            if (note.position.y < -3.5) {
                this.engine.scene.remove(note);
                this.notes = this.notes.filter(n => n !== note);
                this.combo = 0;
                this.engine.notifyScore(this.score, this.combo);
                this.engine.showFeedback('MANQUÉ !', '#ef4444');
            }
        });
    }

    onKeyDown(key) {
        if (!this.isActive) return;
        const laneIndex = this.keys.indexOf(key.toUpperCase());
        if (laneIndex === -1) return;

        const targetNotes = this.notes.filter(n => n.userData.lane === laneIndex);
        let hit = false;

        targetNotes.forEach(note => {
            if (Math.abs(note.position.y - (-2.2)) < 0.8) {
                hit = true;
                this.engine.scene.remove(note);
                this.notes = this.notes.filter(n => n !== note);
                this.engine.createExplosion(note.position, note.material.color);
                this.combo++;
                this.score += 150 * Math.min(this.combo, 5);
                this.engine.notifyScore(this.score, this.combo);
                this.engine.showFeedback('PARFAIT ! 🔥', '#10b981');
                this.engine.rewardProgressBonus(250);
            }
        });

        if (!hit) {
            this.combo = 0;
            this.engine.notifyScore(this.score, this.combo);
            this.engine.showFeedback('RATÉ !', '#ef4444');
        }
    }

    stop() {
        super.stop();
        this.notes.forEach(n => this.engine.scene.remove(n));
        this.notes = [];
    }
}

class MiniGameCoordinator {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.raycaster = null;
        this.mouse = null;
        this.timer = 30;
        this.gameInterval = null;
        this.activeGame = null;
        this.games = new Map();
    }

    init() {
        const container = document.getElementById('stage-canvas-area');
        const canvas = document.getElementById('three-viewport');
        if (!container || !canvas) return;

        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x0a0a14, 0.035);

        this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
        this.camera.position.z = 8;

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.initLights();
        this.initGames();
        this.bindEvents(canvas);
        this.animate();
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0x6C63FF, 2, 50);
        pointLight.position.set(0, 5, 5);
        this.scene.add(pointLight);
    }

    initGames() {
        this.games.set('bugs', new BugHunterGame(this));
        this.games.set('terminal', new CyberTerminalGame(this));
        this.games.set('rhythm', new RhythmRunnerGame(this));
    }

    bindEvents(canvas) {
        window.addEventListener('resize', () => {
            const container = document.getElementById('stage-canvas-area');
            if (!container || !this.renderer || !this.camera) return;
            this.camera.aspect = container.clientWidth / container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(container.clientWidth, container.clientHeight);
        });

        canvas.addEventListener('pointerdown', (e) => {
            if (!this.activeGame) return;
            const rect = this.renderer.domElement.getBoundingClientRect();
            this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            this.activeGame.onPointerDown(this.mouse, this.raycaster);
        });

        window.addEventListener('keydown', (e) => {
            if (this.activeGame && this.activeGame.onKeyDown) {
                this.activeGame.onKeyDown(e.key);
            }
        });
    }

    clearScene() {
        while (this.scene.children.length > 0) {
            const obj = this.scene.children[0];
            this.scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                else obj.material.dispose();
            }
        }
        this.initLights();
    }

    createExplosion(pos, color) {
        const particleCount = 18;
        const geom = new THREE.BufferGeometry();
        const positions = [];
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            positions.push(pos.x, pos.y, pos.z);
            velocities.push(
                (Math.random() - 0.5) * 0.25,
                (Math.random() - 0.5) * 0.25,
                (Math.random() - 0.5) * 0.25
            );
        }
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({ color, size: 0.15, transparent: true, opacity: 1 });
        const pSystem = new THREE.Points(geom, mat);
        this.scene.add(pSystem);

        setTimeout(() => {
            this.scene.remove(pSystem);
            geom.dispose();
            mat.dispose();
        }, 600);
    }

    showFeedback(text, color) {
        const hud = document.getElementById('stage-feedback');
        if (!hud) return;
        hud.textContent = text;
        hud.style.color = color;
        hud.style.opacity = '1';
        setTimeout(() => { hud.style.opacity = '0'; }, 600);
    }

    notifyScore(score, combo) {
        const scoreEl = document.getElementById('hud-score');
        const comboEl = document.getElementById('hud-combo');
        if (scoreEl) scoreEl.textContent = score.toLocaleString('fr-FR');
        if (comboEl) comboEl.textContent = 'x' + combo;
    }

    rewardProgressBonus(clicksToRemove) {
        try {
            const raw = localStorage.getItem('decodex_game_progress');
            if (raw) {
                const data = JSON.parse(raw);
                if (data && typeof data.counter === 'number') {
                    data.counter = Math.max(0, data.counter - clicksToRemove);
                    data.totalClicks = (data.totalClicks || 0) + clicksToRemove;
                    localStorage.setItem('decodex_game_progress', JSON.stringify(data));
                }
            }
        } catch (e) {}
    }

    startGame(mode) {
        if (this.activeGame) this.activeGame.stop();
        this.clearScene();

        this.timer = 30;
        this.notifyScore(0, 0);
        const timerEl = document.getElementById('hud-timer');
        if (timerEl) timerEl.textContent = '30s';

        const overlay = document.getElementById('game-overlay');
        const terminalUi = document.getElementById('terminal-interface');
        const rhythmUi = document.getElementById('rhythm-lanes');
        if (overlay) overlay.classList.add('hidden');

        if (terminalUi) terminalUi.classList.toggle('hidden', mode !== 'terminal');
        if (rhythmUi) rhythmUi.classList.toggle('hidden', mode !== 'rhythm');

        this.activeGame = this.games.get(mode);
        if (this.activeGame) this.activeGame.start();

        if (this.gameInterval) clearInterval(this.gameInterval);
        this.gameInterval = setInterval(() => {
            this.timer--;
            if (timerEl) timerEl.textContent = this.timer + 's';
            if (mode === 'rhythm' && this.activeGame) this.activeGame.spawnNote();
            if (this.timer <= 0) this.endGame();
        }, 1000);
    }

    endGame() {
        clearInterval(this.gameInterval);
        const score = this.activeGame ? this.activeGame.score : 0;
        if (this.activeGame) this.activeGame.stop();
        this.activeGame = null;

        const overlay = document.getElementById('game-overlay');
        const overlayCard = document.getElementById('overlay-modal-card');
        if (overlay && overlayCard) {
            overlayCard.innerHTML = `
                <h2>Partie terminée ! 🏆</h2>
                <p>Ton score : <strong>${score.toLocaleString('fr-FR')} points</strong>.<br>Ces points ont été immédiatement déduits de votre compteur d'intranet !</p>
                <div style="display:flex;gap:12px;justify-content:center;">
                    <button class="btn-launch-game" onclick="MiniGamesEngine.startGame('bugs')">Rejouer</button>
                    <a href="dashboard.html" class="header-action-btn" style="padding:10px 18px;">Voir mon compteur</a>
                </div>
            `;
            overlay.classList.remove('hidden');
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.activeGame && this.activeGame.update) {
            this.activeGame.update();
        }
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}

const coordinatorInstance = new MiniGameCoordinator();

const MiniGamesEngine = {
    init:      () => coordinatorInstance.init(),
    startGame: (mode) => coordinatorInstance.startGame(mode)
};

window.MiniGamesEngine = MiniGamesEngine;

document.addEventListener('DOMContentLoaded', () => MiniGamesEngine.init());
