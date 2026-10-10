'use strict';

const MiniGamesEngine = (() => {
    let currentMode = 'bugs';
    let scene, camera, renderer, animationFrameId;
    let score = 0;
    let timer = 30;
    let gameInterval = null;
    let isPlaying = false;

    let bugObjects = [];
    let raycaster, mouse;

    let rhythmNotes = [];
    let rhythmScore = 0;
    let combo = 0;

    let terminalTarget = '';
    let terminalScore = 0;

    function initThree() {
        const container = document.getElementById('stage-canvas-area');
        const canvas = document.getElementById('three-viewport');
        if (!container || !canvas) return;

        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0a0a14, 0.035);

        camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.z = 8;

        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0x6C63FF, 2, 50);
        pointLight.position.set(0, 5, 5);
        scene.add(pointLight);

        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();

        window.addEventListener('resize', onWindowResize);
        canvas.addEventListener('pointerdown', onCanvasClick);
    }

    function onWindowResize() {
        const container = document.getElementById('stage-canvas-area');
        if (!container || !renderer || !camera) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }

    function clearScene() {
        if (!scene) return;
        while (scene.children.length > 0) {
            const obj = scene.children[0];
            scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                else obj.material.dispose();
            }
        }
        const amb = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(amb);
        const pLight = new THREE.PointLight(0x6C63FF, 2, 50);
        pLight.position.set(0, 5, 5);
        scene.add(pLight);
        bugObjects = [];
        rhythmNotes = [];
    }

    function spawn3DBug() {
        if (!isPlaying || currentMode !== 'bugs') return;
        const geometries = [
            new THREE.IcosahedronGeometry(0.7, 0),
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.TorusGeometry(0.6, 0.25, 12, 24),
            new THREE.OctahedronGeometry(0.8, 0)
        ];
        const colors = [0xef4444, 0xf59e0b, 0x8b5cf6, 0x06b6d4, 0xec4899];
        const geom = geometries[Math.floor(Math.random() * geometries.length)];
        const color = colors[Math.floor(Math.random() * colors.length)];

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
            vy: (Math.random() - 0.5) * 0.03,
            created: Date.now()
        };

        scene.add(mesh);
        bugObjects.push(mesh);
    }

    function onCanvasClick(e) {
        if (!isPlaying || currentMode !== 'bugs') return;
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(bugObjects);

        if (intersects.length > 0) {
            const hit = intersects[0].object;
            createExplosion(hit.position, hit.material.color);
            scene.remove(hit);
            bugObjects = bugObjects.filter(b => b !== hit);
            score += 100;
            updateHUD();
            rewardProgressBonus(500);
        }
    }

    function createExplosion(pos, color) {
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

        const mat = new THREE.PointsMaterial({
            color: color,
            size: 0.15,
            transparent: true,
            opacity: 1
        });

        const pSystem = new THREE.Points(geom, mat);
        pSystem.userData = { velocities, birth: Date.now() };
        scene.add(pSystem);

        setTimeout(() => {
            scene.remove(pSystem);
            geom.dispose();
            mat.dispose();
        }, 600);
    }

    function initCyberTunnel() {
        clearScene();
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
        scene.add(gridFloor);

        const gridCeil = new THREE.Mesh(gridGeom, gridMat);
        gridCeil.rotation.x = Math.PI / 2;
        gridCeil.position.y = 3;
        scene.add(gridCeil);
    }

    const TERMINAL_CHALLENGES = [
        'sudo decode-repair --force',
        'kill -9 process_corruption',
        'git restore system_core.decodex',
        'curl -X POST /api/clear_malus',
        'chmod 777 firewall_override',
        'grep -v "ABSENCE" assiduite.log',
        'docker restart intranet_prod',
        'ssh root@ecole-decode.fr'
    ];

    function nextTerminalChallenge() {
        terminalTarget = TERMINAL_CHALLENGES[Math.floor(Math.random() * TERMINAL_CHALLENGES.length)];
        const log = document.getElementById('terminal-log');
        const input = document.getElementById('terminal-input');
        if (log) {
            log.innerHTML += `<div style="color:#ef4444;margin-top:6px;">[ANOMALIE] Tapez immédiatement la commande :</div><div style="color:#fde047;font-weight:700;">&gt; ${terminalTarget}</div>`;
            log.scrollTop = log.scrollHeight;
        }
        if (input) {
            input.value = '';
            input.focus();
        }
    }

    const RHYTHM_KEYS = ['D', 'F', 'J', 'K'];
    const KEY_COLORS = [0x38bdf8, 0x818cf8, 0xc084fc, 0xf472b6];

    function spawnRhythmNote() {
        if (!isPlaying || currentMode !== 'rhythm') return;
        const laneIndex = Math.floor(Math.random() * 4);
        const geom = new THREE.BoxGeometry(1.2, 0.4, 0.4);
        const mat = new THREE.MeshStandardMaterial({
            color: KEY_COLORS[laneIndex],
            emissive: KEY_COLORS[laneIndex],
            emissiveIntensity: 0.6
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.x = (laneIndex - 1.5) * 1.8;
        mesh.position.y = 4.5;
        mesh.position.z = 0;
        mesh.userData = { lane: laneIndex, key: RHYTHM_KEYS[laneIndex] };

        scene.add(mesh);
        rhythmNotes.push(mesh);
    }

    function initRhythmKeyEvents() {
        window.addEventListener('keydown', (e) => {
            if (!isPlaying || currentMode !== 'rhythm') return;
            const k = e.key.toUpperCase();
            const laneIndex = RHYTHM_KEYS.indexOf(k);
            if (laneIndex === -1) return;

            const targetNotes = rhythmNotes.filter(n => n.userData.lane === laneIndex);
            let hit = false;
            targetNotes.forEach(note => {
                if (Math.abs(note.position.y - (-2.2)) < 0.8) {
                    hit = true;
                    scene.remove(note);
                    rhythmNotes = rhythmNotes.filter(n => n !== note);
                    createExplosion(note.position, note.material.color);
                    combo++;
                    rhythmScore += 150 * Math.min(combo, 5);
                    score = rhythmScore;
                    updateHUD();
                    showFeedback('PARFAIT ! 🔥', '#10b981');
                    rewardProgressBonus(250);
                }
            });

            if (!hit) {
                combo = 0;
                showFeedback('RATÉ !', '#ef4444');
            }
        });
    }

    function showFeedback(text, color) {
        const hud = document.getElementById('stage-feedback');
        if (!hud) return;
        hud.textContent = text;
        hud.style.color = color;
        hud.style.opacity = '1';
        setTimeout(() => { hud.style.opacity = '0'; }, 600);
    }

    function rewardProgressBonus(clicksToRemove) {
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

    function updateHUD() {
        const scoreEl = document.getElementById('hud-score');
        const timerEl = document.getElementById('hud-timer');
        const comboEl = document.getElementById('hud-combo');
        if (scoreEl) scoreEl.textContent = score.toLocaleString('fr-FR');
        if (timerEl) timerEl.textContent = timer + 's';
        if (comboEl) comboEl.textContent = 'x' + combo;
    }

    function animate() {
        animationFrameId = requestAnimationFrame(animate);

        if (currentMode === 'bugs') {
            bugObjects.forEach(mesh => {
                mesh.rotation.x += mesh.userData.rotX;
                mesh.rotation.y += mesh.userData.rotY;
                mesh.position.x += mesh.userData.vx;
                mesh.position.y += mesh.userData.vy;
                if (Math.abs(mesh.position.x) > 5) mesh.userData.vx *= -1;
                if (Math.abs(mesh.position.y) > 3) mesh.userData.vy *= -1;
            });
        } else if (currentMode === 'rhythm') {
            rhythmNotes.forEach(note => {
                note.position.y -= 0.08;
                if (note.position.y < -3.5) {
                    scene.remove(note);
                    rhythmNotes = rhythmNotes.filter(n => n !== note);
                    combo = 0;
                    showFeedback('MANQUÉ !', '#ef4444');
                }
            });
        }

        if (renderer && scene && camera) {
            renderer.render(scene, camera);
        }
    }

    function startGame(mode) {
        currentMode = mode;
        isPlaying = true;
        score = 0;
        combo = 0;
        timer = 30;
        updateHUD();

        const overlay = document.getElementById('game-overlay');
        const terminalUi = document.getElementById('terminal-interface');
        const rhythmUi = document.getElementById('rhythm-lanes');
        if (overlay) overlay.classList.add('hidden');

        if (mode === 'bugs') {
            if (terminalUi) terminalUi.classList.add('hidden');
            if (rhythmUi) rhythmUi.classList.add('hidden');
            clearScene();
            for (let i = 0; i < 5; i++) spawn3DBug();
            gameInterval = setInterval(() => {
                if (bugObjects.length < 8) spawn3DBug();
                timer--;
                updateHUD();
                if (timer <= 0) endGame();
            }, 1000);
        } else if (mode === 'terminal') {
            if (terminalUi) terminalUi.classList.remove('hidden');
            if (rhythmUi) rhythmUi.classList.add('hidden');
            initCyberTunnel();
            const log = document.getElementById('terminal-log');
            if (log) log.innerHTML = '<div style="color:#10b981;">[CONNEXION ÉTABLIE AVEC LE SERVEUR INTRANET]</div>';
            nextTerminalChallenge();

            const input = document.getElementById('terminal-input');
            if (input) {
                input.onkeydown = (e) => {
                    if (e.key === 'Enter') {
                        if (input.value.trim() === terminalTarget) {
                            terminalScore += 200;
                            score = terminalScore;
                            updateHUD();
                            rewardProgressBonus(1000);
                            showFeedback('COMMANDE VALIDÉE !', '#10b981');
                            nextTerminalChallenge();
                        } else {
                            showFeedback('COMMANDE ERRONÉE !', '#ef4444');
                        }
                    }
                };
            }

            gameInterval = setInterval(() => {
                timer--;
                updateHUD();
                if (timer <= 0) endGame();
            }, 1000);
        } else if (mode === 'rhythm') {
            if (terminalUi) terminalUi.classList.add('hidden');
            if (rhythmUi) rhythmUi.classList.remove('hidden');
            clearScene();
            initRhythmScene();
            gameInterval = setInterval(() => {
                spawnRhythmNote();
                timer--;
                updateHUD();
                if (timer <= 0) endGame();
            }, 850);
        }
    }

    function initRhythmScene() {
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
        scene.add(grid);
    }

    function endGame() {
        isPlaying = false;
        clearInterval(gameInterval);
        const overlay = document.getElementById('game-overlay');
        const overlayCard = document.getElementById('overlay-modal-card');
        if (overlay && overlayCard) {
            overlayCard.innerHTML = `
                <h2>Partie terminée ! 🏆</h2>
                <p>Ton score : <strong>${score.toLocaleString('fr-FR')} points</strong>.<br>Tes points ont réduit le compteur principal de clics restants !</p>
                <div style="display:flex;gap:12px;justify-content:center;">
                    <button class="btn-launch-game" onclick="MiniGamesEngine.startGame('${currentMode}')">Rejouer</button>
                    <a href="dashboard.html" class="header-action-btn" style="padding:10px 18px;">Voir mon compteur</a>
                </div>
            `;
            overlay.classList.remove('hidden');
        }
    }

    function init() {
        initThree();
        initRhythmKeyEvents();
        animate();
    }

    return { init, startGame };
})();

document.addEventListener('DOMContentLoaded', () => MiniGamesEngine.init());
