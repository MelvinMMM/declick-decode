

(function (global) {
    'use strict';

    const CHALLENGES_100K = {
        900000: {
            threshold: 900000,
            level: 'Novice',
            badge: '🌱 PALIERS 900 000 CLICS',
            title: 'Addition Système',
            desc: 'Écris une fonction <code>addition(a, b)</code> qui retourne la somme exacte de deux nombres.',
            points: 10,
            js: {
                fnName: 'addition',
                tests: [
                    { args: [2, 3], expected: 5 },
                    { args: [-4, 10], expected: 6 },
                    { args: [0, 0], expected: 0 },
                    { args: [125, 275], expected: 400 }
                ]
            },
            php: {
                fnName: 'addition',
                tests: [
                    { args: [2, 3], expected: 5 },
                    { args: [-4, 10], expected: 6 },
                    { args: [0, 0], expected: 0 },
                    { args: [125, 275], expected: 400 }
                ]
            }
        },
        800000: {
            threshold: 800000,
            level: 'Novice',
            badge: '🌱 PALIERS 800 000 CLICS',
            title: 'Détecteur de Parité',
            desc: 'Écris une fonction <code>estPair(n)</code> qui retourne <code>true</code> si le nombre est pair, ou <code>false</code> s\'il est impair.',
            points: 12,
            js: {
                fnName: 'estPair',
                tests: [
                    { args: [4], expected: true },
                    { args: [7], expected: false },
                    { args: [0], expected: true },
                    { args: [-2], expected: true }
                ]
            },
            php: {
                fnName: 'estPair',
                tests: [
                    { args: [4], expected: true },
                    { args: [7], expected: false },
                    { args: [0], expected: true },
                    { args: [-2], expected: true }
                ]
            }
        },
        700000: {
            threshold: 700000,
            level: 'Initié',
            badge: '⚡ PALIERS 700 000 CLICS',
            title: 'Inversion de Flux',
            desc: 'Écris une fonction <code>inverser(str)</code> qui retourne la chaîne de caractères inversée (ex: "decode" -> "edoced").',
            points: 15,
            js: {
                fnName: 'inverser',
                tests: [
                    { args: ['hello'], expected: 'olleh' },
                    { args: ['decode'], expected: 'edoced' },
                    { args: ['a'], expected: 'a' },
                    { args: ['12345'], expected: '54321' }
                ]
            },
            php: {
                fnName: 'inverser',
                tests: [
                    { args: ['hello'], expected: 'olleh' },
                    { args: ['decode'], expected: 'edoced' },
                    { args: ['a'], expected: 'a' },
                    { args: ['12345'], expected: '54321' }
                ]
            }
        },
        600000: {
            threshold: 600000,
            level: 'Initié',
            badge: '⚡ PALIERS 600 000 CLICS',
            title: 'Pic de Surcharge (Maximum)',
            desc: 'Écris une fonction <code>trouverMax(arr)</code> qui retourne le plus grand nombre présent dans un tableau non vide.',
            points: 18,
            js: {
                fnName: 'trouverMax',
                tests: [
                    { args: [[1, 5, 3, 9, 2]], expected: 9 },
                    { args: [[-10, -3, -50]], expected: -3 },
                    { args: [[42]], expected: 42 }
                ]
            },
            php: {
                fnName: 'trouverMax',
                tests: [
                    { args: [[1, 5, 3, 9, 2]], expected: 9 },
                    { args: [[-10, -3, -50]], expected: -3 },
                    { args: [[42]], expected: 42 }
                ]
            }
        },
        500000: {
            threshold: 500000,
            level: 'Intermédiaire',
            badge: '🔥 PALIERS 500 000 CLICS',
            title: 'Filtrage Positif',
            desc: 'Écris une fonction <code>positifs(arr)</code> qui filtre et retourne uniquement les entiers strictement positifs (> 0) du tableau.',
            points: 20,
            js: {
                fnName: 'positifs',
                tests: [
                    { args: [[-2, 4, -1, 7, 0, 9]], expected: [4, 7, 9] },
                    { args: [[-5, -2]], expected: [] },
                    { args: [[10, 20]], expected: [10, 20] }
                ]
            },
            php: {
                fnName: 'positifs',
                tests: [
                    { args: [[-2, 4, -1, 7, 0, 9]], expected: [4, 7, 9] },
                    { args: [[-5, -2]], expected: [] },
                    { args: [[10, 20]], expected: [10, 20] }
                ]
            }
        },
        400000: {
            threshold: 400000,
            level: 'Intermédiaire',
            badge: '🔥 PALIERS 400 000 CLICS',
            title: 'Analyseur de Voyelles',
            desc: 'Écris une fonction <code>compterVoyelles(str)</code> qui compte le nombre de voyelles (a, e, i, o, u, y - insensibles à la casse).',
            points: 22,
            js: {
                fnName: 'compterVoyelles',
                tests: [
                    { args: ['decodex'], expected: 3 },
                    { args: ['bcdfg'], expected: 0 },
                    { args: ['Alerte Voyelle'], expected: 6 }
                ]
            },
            php: {
                fnName: 'compterVoyelles',
                tests: [
                    { args: ['decodex'], expected: 3 },
                    { args: ['bcdfg'], expected: 0 },
                    { args: ['Alerte Voyelle'], expected: 6 }
                ]
            }
        },
        300000: {
            threshold: 300000,
            level: 'Avancé',
            badge: '💀 PALIERS 300 000 CLICS',
            title: 'Calcul Factoriel',
            desc: 'Écris une fonction <code>factorielle(n)</code> qui retourne la factorielle d\'un entier positif n (avec <code>factorielle(0) = 1</code>).',
            points: 25,
            js: {
                fnName: 'factorielle',
                tests: [
                    { args: [0], expected: 1 },
                    { args: [1], expected: 1 },
                    { args: [5], expected: 120 },
                    { args: [6], expected: 720 }
                ]
            },
            php: {
                fnName: 'factorielle',
                tests: [
                    { args: [0], expected: 1 },
                    { args: [1], expected: 1 },
                    { args: [5], expected: 120 },
                    { args: [6], expected: 720 }
                ]
            }
        },
        200000: {
            threshold: 200000,
            level: 'Avancé',
            badge: '💀 PALIERS 200 000 CLICS',
            title: 'Vérificateur de Palindrome',
            desc: 'Écris une fonction <code>estPalindrome(str)</code> qui retourne <code>true</code> si la chaîne est un palindrome (insensible à la casse et sans espaces).',
            points: 28,
            js: {
                fnName: 'estPalindrome',
                tests: [
                    { args: ['Kayak'], expected: true },
                    { args: ['radar'], expected: true },
                    { args: ['decodex'], expected: false },
                    { args: ['Engage le jeu que je le gagne'], expected: true }
                ]
            },
            php: {
                fnName: 'estPalindrome',
                tests: [
                    { args: ['Kayak'], expected: true },
                    { args: ['radar'], expected: true },
                    { args: ['decodex'], expected: false },
                    { args: ['Engage le jeu que je le gagne'], expected: true }
                ]
            }
        },
        100000: {
            threshold: 100000,
            level: 'Expert',
            badge: '☠️ PALIERS 100 000 CLICS',
            title: 'Somme des Chiffres',
            desc: 'Écris une fonction <code>sommeChiffres(n)</code> qui calcule la somme de tous les chiffres composant l\'entier positif n (ex: 1234 -> 10).',
            points: 35,
            js: {
                fnName: 'sommeChiffres',
                tests: [
                    { args: [1234], expected: 10 },
                    { args: [999], expected: 27 },
                    { args: [7], expected: 7 },
                    { args: [1005], expected: 6 }
                ]
            },
            php: {
                fnName: 'sommeChiffres',
                tests: [
                    { args: [1234], expected: 10 },
                    { args: [999], expected: 27 },
                    { args: [7], expected: 7 },
                    { args: [1005], expected: 6 }
                ]
            }
        }
    };

    function areDeepEqual(a, b) {
        if (a === b) return true;
        if (typeof a !== typeof b) return false;
        if (Array.isArray(a) && Array.isArray(b)) {
            if (a.length !== b.length) return false;
            for (let i = 0; i < a.length; i++) {
                if (!areDeepEqual(a[i], b[i])) return false;
            }
            return true;
        }
        return false;
    }

    function evaluateJsCode(codeStr, fnName, tests) {
        try {
            
            const factory = new Function(`"use strict"; ${codeStr}; return (typeof ${fnName} === 'function') ? ${fnName} : null;`);
            const userFn = factory();
            if (typeof userFn !== 'function') {
                return { success: false, error: `La fonction '${fnName}' n'a pas été déclarée correctement.` };
            }

            const results = [];
            for (let i = 0; i < tests.length; i++) {
                const t = tests[i];
                
                const argsClone = JSON.parse(JSON.stringify(t.args));
                const actual = userFn.apply(null, argsClone);
                const passed = areDeepEqual(actual, t.expected);
                results.push({
                    testIndex: i + 1,
                    args: t.args,
                    expected: t.expected,
                    actual: actual,
                    passed: passed
                });
                if (!passed) {
                    return {
                        success: false,
                        error: `Échec au test #${i + 1} : Pour (${t.args.map(a => JSON.stringify(a)).join(', ')}), attendu ${JSON.stringify(t.expected)}, mais obtenu ${JSON.stringify(actual)}`,
                        details: results
                    };
                }
            }

            return {
                success: true,
                message: `✅ Tous les ${tests.length} tests unitaires sont validés avec succès !`,
                details: results
            };
        } catch (err) {
            return { success: false, error: `Erreur d'exécution JS : ${err.message}` };
        }
    }

    function evaluatePhpCode(codeStr, fnName, tests) {
        
        const fnRegex = new RegExp(`function\\s+${fnName}\\s*\\(`, 'i');
        if (!fnRegex.test(codeStr)) {
            return { success: false, error: `La fonction PHP 'function ${fnName}(...)' est introuvable dans ton code.` };
        }

        try {
            
            let jsEquivalent = codeStr
                .replace(/<\?php/g, '')
                .replace(/\?>/g, '')
                .replace(/\$([a-zA-Z0-9_]+)/g, '$1') 
                .replace(/strrev\(([^)]+)\)/g, '$1.split("").reverse().join("")')
                .replace(/max\(([^)]+)\)/g, 'Math.max(...$1)')
                .replace(/min\(([^)]+)\)/g, 'Math.min(...$1)')
                .replace(/count\(([^)]+)\)/g, '$1.length')
                .replace(/strlen\(([^)]+)\)/g, '$1.length')
                .replace(/strtolower\(([^)]+)\)/g, '$1.toLowerCase()')
                .replace(/strtoupper\(([^)]+)\)/g, '$1.toUpperCase()')
                .replace(/preg_replace\(\s*['"]\/([^'"]+)\/['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*([^)]+)\)/g, '$3.replace(/$1/g, "$2")')
                .replace(/preg_match_all\(\s*['"]\/([^'"]+)\/['"]i?\s*,\s*([^,]+)\s*,\s*([^)]+)\)/g, '$3 = ($2.match(/$1/gi) || [])')
                .replace(/array_values\(\s*array_filter\(\s*([^,]+)\s*,\s*fn\(([^)]+)\)\s*=>\s*([^)]+)\)\)/g, '$1.filter($2 => $3)')
                .replace(/array_filter\(\s*([^,]+)\s*,\s*fn\(([^)]+)\)\s*=>\s*([^)]+)\)/g, '$1.filter($2 => $3)')
                .replace(/array_sum\(\s*str_split\(\s*\(string\)([^)]+)\)\)/g, 'String($1).split("").reduce((a,c)=>a+Number(c),0)')
                .replace(/array_sum\(([^)]+)\)/g, '$1.reduce((a,b)=>a+b,0)')
                .replace(/str_split\(([^)]+)\)/g, '$1.split("")');

            return evaluateJsCode(jsEquivalent, fnName, tests);
        } catch (err) {
            return { success: false, error: `Erreur d'analyseur PHP local : ${err.message}` };
        }
    }

    class PlatformerGame {
        constructor(canvas, options = {}) {
            this.canvas = canvas;
            this.ctx = (canvas && typeof canvas.getContext === 'function') ? canvas.getContext('2d') : null;
            this.onWin = options.onWin || (() => {});
            this.onLose = options.onLose || (() => {});
            this.onTick = options.onTick || (() => {});

            this.threshold = options.threshold || 900000;
            this.difficulty = options.difficulty || (this.threshold <= 300000 ? 'hard' : (this.threshold <= 600000 ? 'medium' : 'easy'));
            this.timeRemaining = 30.0;
            this.isRunning = false;
            this.animFrame = null;
            this.lastFrameTime = 0;

            this.keys = { left: false, right: false, up: false };

            this.player = {
                x: 30,
                y: 220,
                w: 16,
                h: 20,
                vx: 0,
                vy: 0,
                speed: 3.4,
                jumpPower: -8.4,
                gravity: 0.44,
                onGround: false,
                color: '#00ff87',
                spawnX: 30,
                spawnY: 220
            };

            this.particles = [];
            this.initLevel();
        }

        initLevel() {
            const w = this.canvas ? this.canvas.width : 560;
            const h = this.canvas ? this.canvas.height : 280;

            const isHard = (this.difficulty === 'hard') || (this.threshold <= 300000);
            const isMedium = (this.difficulty === 'medium') || (this.threshold <= 600000 && !isHard);

            if (isHard) {
                
                this.platforms = [
                    { x: 10, y: 245, w: 60, h: 14, type: 'solid' },
                    { x: 95, y: 210, w: 55, h: 14, type: 'crumbling', crumbleTimer: 0, respawnTimer: 0, collapsed: false },
                    { x: 170, y: 180, w: 50, h: 14, type: 'moving', vx: 1.2, minX: 160, maxX: 200 },
                    { x: 260, y: 150, w: 55, h: 14, type: 'moving-v', vy: 1.4, minY: 110, maxY: 180 },
                    { x: 350, y: 130, w: 55, h: 14, type: 'crumbling', crumbleTimer: 0, respawnTimer: 0, collapsed: false },
                    { x: 460, y: 95, w: 85, h: 16, type: 'solid' }
                ];
                
                this.hazards = [
                    { x: 228, y: 90, w: 12, h: 75, vy: 1.8, minY: 50, maxY: 165, active: true, blinkTimer: 0 },
                    { x: 420, y: 70, w: 12, h: 75, vy: 1.8, minY: 40, maxY: 145, active: true, blinkTimer: 0 }
                ];
            } else if (isMedium) {
                
                this.platforms = [
                    { x: 10, y: 245, w: 65, h: 14, type: 'solid' },
                    { x: 110, y: 205, w: 60, h: 14, type: 'moving-v', vy: 1.2, minY: 170, maxY: 220 },
                    { x: 205, y: 165, w: 55, h: 14, type: 'crumbling', crumbleTimer: 0, respawnTimer: 0, collapsed: false },
                    { x: 305, y: 140, w: 60, h: 14, type: 'moving', vx: 1.5, minX: 290, maxX: 350 },
                    { x: 390, y: 155, w: 50, h: 14, type: 'solid' },
                    { x: 470, y: 100, w: 75, h: 16, type: 'solid' }
                ];
                this.hazards = [
                    { x: 275, y: 80, w: 12, h: 75, vy: 1.8, minY: 55, maxY: 155, active: true, blinkTimer: 0 },
                    { x: 445, y: 60, w: 10, h: 70, vy: 1.5, minY: 45, maxY: 135, active: true, blinkTimer: 0 }
                ];
            } else {
                
                this.platforms = [
                    { x: 10, y: 240, w: 75, h: 14, type: 'solid' },
                    { x: 115, y: 200, w: 65, h: 14, type: 'crumbling', crumbleTimer: 0, respawnTimer: 0, collapsed: false },
                    { x: 215, y: 165, w: 70, h: 14, type: 'moving', vx: 1.4, minX: 195, maxX: 265 },
                    { x: 335, y: 135, w: 65, h: 14, type: 'solid' },
                    { x: 435, y: 105, w: 95, h: 16, type: 'solid' }
                ];
                this.hazards = [
                    { x: 300, y: 75, w: 12, h: 75, vy: 1.5, minY: 50, maxY: 150, active: true, blinkTimer: 0 }
                ];
            }

            const lastPlat = this.platforms[this.platforms.length - 1];
            this.portal = {
                x: lastPlat.x + Math.round(lastPlat.w / 2) - 13,
                y: lastPlat.y - 40,
                w: 26,
                h: 40,
                pulse: 0
            };
        }

        start() {
            if (this.isRunning) return;
            this.isRunning = true;
            this.timeRemaining = 30.0;
            this.lastFrameTime = performance.now();
            this.initLevel();

            this.bindControls();
            this.loop();
        }

        stop() {
            this.isRunning = false;
            if (this.animFrame) {
                cancelAnimationFrame(this.animFrame);
                this.animFrame = null;
            }
            this.unbindControls();
        }

        bindControls() {
            this._onKeyDown = (e) => {
                if (!this.isRunning) return;
                const k = e.key ? e.key.toLowerCase() : '';
                if (k === 'arrowleft' || k === 'q' || k === 'a') {
                    this.keys.left = true;
                    e.preventDefault();
                }
                if (k === 'arrowright' || k === 'd') {
                    this.keys.right = true;
                    e.preventDefault();
                }
                if (k === 'arrowup' || k === ' ' || k === 'z' || k === 'w') {
                    this.keys.up = true;
                    e.preventDefault();
                }
            };

            this._onKeyUp = (e) => {
                const k = e.key ? e.key.toLowerCase() : '';
                if (k === 'arrowleft' || k === 'q' || k === 'a') this.keys.left = false;
                if (k === 'arrowright' || k === 'd') this.keys.right = false;
                if (k === 'arrowup' || k === ' ' || k === 'z' || k === 'w') this.keys.up = false;
            };

            window.addEventListener('keydown', this._onKeyDown);
            window.addEventListener('keyup', this._onKeyUp);
        }

        unbindControls() {
            if (this._onKeyDown && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') window.removeEventListener('keydown', this._onKeyDown);
            if (this._onKeyUp && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') window.removeEventListener('keyup', this._onKeyUp);
        }

        update(dt) {
            
            this.timeRemaining = Math.max(0, this.timeRemaining - dt);
            this.onTick(this.timeRemaining);

            if (this.timeRemaining <= 0) {
                this.stop();
                this.onLose('timeout');
                return;
            }

            const p = this.player;

            p.vx = 0;
            if (this.keys.left) p.vx = -p.speed;
            if (this.keys.right) p.vx = p.speed;

            if (this.keys.up && p.onGround) {
                p.vy = p.jumpPower;
                p.onGround = false;
                this.spawnParticles(p.x + p.w / 2, p.y + p.h, 6, '#00ff87');
            }

            p.vy += p.gravity;
            if (p.vy > 9) p.vy = 9;

            p.x += p.vx;
            
            if (p.x < 0) p.x = 0;
            if (p.x + p.w > this.canvas.width) p.x = this.canvas.width - p.w;

            p.y += p.vy;
            p.onGround = false;

            this.platforms.forEach(plat => {
                if (plat.type === 'moving') {
                    plat.x += plat.vx;
                    if (plat.x < plat.minX || plat.x > plat.maxX) {
                        plat.vx = -plat.vx;
                    }
                }
                if (plat.type === 'moving-v') {
                    plat.y += plat.vy;
                    if (plat.y < plat.minY || plat.y > plat.maxY) {
                        plat.vy = -plat.vy;
                    }
                }
                if (plat.type === 'crumbling') {
                    
                    if (plat.crumbleTimer > 0 && !plat.collapsed) {
                        plat.crumbleTimer += dt;
                        if (plat.crumbleTimer > 0.55) {
                            plat.collapsed = true;
                            plat.respawnTimer = 1.4; 
                            this.spawnParticles(plat.x + plat.w / 2, plat.y + plat.h / 2, 8, '#f59e0b');
                        }
                    }
                    
                    else if (plat.collapsed) {
                        plat.respawnTimer = (plat.respawnTimer || 1.4) - dt;
                        if (plat.respawnTimer <= 0) {
                            plat.collapsed = false;
                            plat.crumbleTimer = 0;
                            plat.respawnTimer = 0;
                            this.spawnParticles(plat.x + plat.w / 2, plat.y + plat.h / 2, 8, '#00ff87');
                        }
                    }
                }
            });

            for (const plat of this.platforms) {
                if (plat.collapsed) continue;
                if (
                    p.x + p.w > plat.x &&
                    p.x < plat.x + plat.w &&
                    p.y + p.h >= plat.y &&
                    p.y + p.h <= plat.y + 12 &&
                    p.vy >= 0
                ) {
                    p.y = plat.y - p.h;
                    p.vy = 0;
                    p.onGround = true;

                    if (plat.type === 'moving') {
                        p.x += plat.vx;
                    }
                    if (plat.type === 'moving-v') {
                        p.y += plat.vy;
                    }
                    if (plat.type === 'crumbling' && plat.crumbleTimer === 0) {
                        plat.crumbleTimer = 0.01;
                    }
                }
            }

            if (p.y > this.canvas.height + 30) {
                this.respawnPlayer();
            }

            this.hazards.forEach(h => {
                if (h.vy) {
                    h.y += h.vy;
                    if (h.y <= h.minY) {
                        h.y = h.minY;
                        h.vy = Math.abs(h.vy);
                    } else if (h.y >= h.maxY) {
                        h.y = h.maxY;
                        h.vy = -Math.abs(h.vy);
                    }
                }
                h.blinkTimer = (h.blinkTimer || 0) + dt;
                h.active = true;

                if (
                    p.x + p.w > h.x &&
                    p.x < h.x + h.w &&
                    p.y + p.h > h.y &&
                    p.y < h.y + h.h
                ) {
                    this.respawnPlayer();
                }
            });

            const pt = this.portal;
            if (
                p.x + p.w >= pt.x &&
                p.x <= pt.x + pt.w &&
                p.y + p.h >= pt.y &&
                p.y <= pt.y + pt.h
            ) {
                this.stop();
                this.onWin();
                return;
            }

            this.particles.forEach(pt => {
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.life -= dt * 2.2;
            });
            this.particles = this.particles.filter(pt => pt.life > 0);
        }

        respawnPlayer() {
            this.player.x = this.player.spawnX;
            this.player.y = this.player.spawnY;
            this.player.vx = 0;
            this.player.vy = 0;
            this.spawnParticles(this.player.x + 8, this.player.y + 10, 12, '#ef4444');

            this.platforms.forEach(plat => {
                if (plat.type === 'crumbling') {
                    plat.collapsed = false;
                    plat.crumbleTimer = 0;
                    plat.respawnTimer = 0;
                }
            });
        }

        spawnParticles(x, y, count, color) {
            for (let i = 0; i < count; i++) {
                this.particles.push({
                    x, y,
                    vx: (Math.random() - 0.5) * 4,
                    vy: (Math.random() - 0.5) * 4,
                    life: 1.0,
                    color: color
                });
            }
        }

        render() {
            if (!this.ctx) return;
            const ctx = this.ctx;
            const w = this.canvas.width;
            const h = this.canvas.height;

            ctx.fillStyle = '#080c10';
            ctx.fillRect(0, 0, w, h);

            ctx.strokeStyle = 'rgba(0, 255, 135, 0.06)';
            ctx.lineWidth = 1;
            for (let x = 0; x < w; x += 24) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
            }
            for (let y = 0; y < h; y += 24) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
            }

            this.platforms.forEach(plat => {
                if (plat.collapsed) {
                    
                    if (plat.respawnTimer && plat.respawnTimer < 0.5) {
                        ctx.save();
                        ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
                        ctx.setLineDash([3, 3]);
                        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
                        ctx.restore();
                    }
                    return;
                }
                ctx.save();
                let drawX = plat.x;
                let drawY = plat.y;
                if (plat.type === 'crumbling') {
                    if (plat.crumbleTimer > 0) {
                        drawX += (Math.random() - 0.5) * 3;
                        drawY += (Math.random() - 0.5) * 2;
                        ctx.fillStyle = '#ef4444'; 
                    } else {
                        ctx.fillStyle = '#f59e0b'; 
                    }
                } else if (plat.type === 'moving') {
                    ctx.fillStyle = '#a855f7'; 
                } else if (plat.type === 'moving-v') {
                    ctx.fillStyle = '#06b6d4'; 
                } else {
                    ctx.fillStyle = '#10b981'; 
                }
                ctx.fillRect(drawX, drawY, plat.w, plat.h);

                ctx.fillStyle = '#ffffff';
                ctx.fillRect(drawX, drawY, plat.w, 2);
                ctx.restore();
            });

            this.hazards.forEach(haz => {
                if (haz.active) {
                    ctx.save();
                    
                    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
                    ctx.shadowColor = '#ff2222';
                    ctx.shadowBlur = 14;
                    ctx.fillRect(haz.x, haz.y, haz.w, haz.h);

                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(haz.x + haz.w / 2 - 1, haz.y, 2, haz.h);

                    ctx.fillStyle = '#7f1d1d';
                    ctx.shadowBlur = 0;
                    ctx.fillRect(haz.x - 2, haz.y - 3, haz.w + 4, 3);
                    ctx.fillRect(haz.x - 2, haz.y + haz.h, haz.w + 4, 3);
                    ctx.restore();
                }
            });

            const pt = this.portal;
            pt.pulse = (pt.pulse || 0) + 0.05;
            const glow = Math.sin(pt.pulse) * 4 + 8;
            ctx.shadowColor = '#00ff87';
            ctx.shadowBlur = glow;
            ctx.fillStyle = '#00ff87';
            ctx.fillRect(pt.x, pt.y, pt.w, pt.h);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 9px monospace';
            ctx.fillText('EXIT', pt.x + 2, pt.y + 24);
            ctx.shadowBlur = 0;

            const p = this.player;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.fillRect(p.x, p.y, p.w, p.h);
            
            ctx.fillStyle = '#05080c';
            ctx.shadowBlur = 0;
            ctx.fillRect(p.x + (p.vx < 0 ? 2 : 8), p.y + 4, 3, 3);
            ctx.fillRect(p.x + (p.vx < 0 ? 7 : 12), p.y + 4, 3, 3);

            this.particles.forEach(part => {
                ctx.fillStyle = part.color;
                ctx.globalAlpha = part.life;
                ctx.fillRect(part.x, part.y, 3, 3);
            });
            ctx.globalAlpha = 1.0;

            ctx.fillStyle = this.timeRemaining < 8 ? '#ef4444' : '#00ff87';
            ctx.font = 'bold 13px monospace';
            ctx.fillText(`CHRONO : ${this.timeRemaining.toFixed(1)}s`, 14, 22);
        }

        loop() {
            if (!this.isRunning) return;
            const now = performance.now();
            const dt = Math.min(0.1, (now - this.lastFrameTime) / 1000);
            this.lastFrameTime = now;

            this.update(dt);
            this.render();

            this.animFrame = requestAnimationFrame(() => this.loop());
        }
    }

    
    // =========================================================================
    // MINI-JEU 2 : LABYRINTHE DU PARE-FEU 2D (MAZE HACKER)
    // =========================================================================
    class MazeGame {
        constructor(canvas, options = {}) {
            this.canvas = canvas;
            this.ctx = (canvas && typeof canvas.getContext === 'function') ? canvas.getContext('2d') : null;
            this.difficulty = options.difficulty || 'medium';
            this.onWin = options.onWin || (() => {});
            this.onLose = options.onLose || (() => {});
            this.onTick = options.onTick || (() => {});

            this.isRunning = false;
            this.animFrame = null;
            this.lastFrameTime = 0;
            this.keyHoldTimer = 0;
            this.activeKey = null;
            this.visitedPath = new Set();

            this.initGrid();
        }

        initGrid() {
            if (this.difficulty === 'easy') {
                this.cols = 21;
                this.rows = 21;
                this.timeRemaining = 40.0;
                this.initialTime = 40.0;
                this.hasTracker = false;
            } else if (this.difficulty === 'hard') {
                this.cols = 29;
                this.rows = 29;
                this.timeRemaining = 35.0;
                this.initialTime = 35.0;
                this.hasTracker = true;
            } else {
                this.cols = 25;
                this.rows = 25;
                this.timeRemaining = 35.0;
                this.initialTime = 35.0;
                this.hasTracker = false;
            }

            this.cellW = this.canvas ? this.canvas.width / this.cols : 20;
            this.cellH = this.canvas ? this.canvas.height / this.rows : 20;

            this.generateMaze();

            this.firewalls = [];
            if (this.difficulty === 'medium' || this.difficulty === 'hard') {
                const midR = Math.floor(this.rows / 2);
                const midC = Math.floor(this.cols / 2);
                let found = null;
                for (let radius = 1; radius < 8; radius++) {
                    for (let dr = -radius; dr <= radius; dr++) {
                        for (let dc = -radius; dc <= radius; dc++) {
                            const r = midR + dr;
                            const c = midC + dc;
                            if (r > 2 && r < this.rows - 2 && c > 2 && c < this.cols - 2) {
                                if (this.grid[r] && this.grid[r][c] === 0) {
                                    found = { col: c, row: r };
                                    break;
                                }
                            }
                        }
                        if (found) break;
                    }
                    if (found) break;
                }
                if (found) {
                    this.firewalls = [
                        { col: found.col, row: found.row, open: false, timer: 0, interval: (this.difficulty === 'hard' ? 1.4 : 1.8) }
                    ];
                }
            }

            if (this.hasTracker) {
                this.tracker = { col: this.exit.col, row: this.exit.row, dir: 1, moveTimer: 0, interval: 0.35 };
            } else {
                this.tracker = null;
            }
        }

        generateMaze() {
            this.grid = [];
            for (let r = 0; r < this.rows; r++) {
                this.grid[r] = new Array(this.cols).fill(1);
            }

            const stack = [[1, 1]];
            this.grid[1][1] = 0;

            const baseDirs = [
                [0, -2],
                [0, 2],
                [-2, 0],
                [2, 0]
            ];

            while (stack.length > 0) {
                const [cx, cy] = stack[stack.length - 1];
                const dirs = [...baseDirs];
                for (let i = dirs.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
                }

                let moved = false;
                for (const [dc, dr] of dirs) {
                    const nx = cx + dc;
                    const ny = cy + dr;
                    if (nx > 0 && nx < this.cols - 1 && ny > 0 && ny < this.rows - 1) {
                        if (this.grid[ny][nx] === 1) {
                            this.grid[cy + dr / 2][cx + dc / 2] = 0;
                            this.grid[ny][nx] = 0;
                            stack.push([nx, ny]);
                            moved = true;
                            break;
                        }
                    }
                }

                if (!moved) {
                    stack.pop();
                }
            }

            this.grid[0][1] = 0;
            this.player = { col: 1, row: 1 };

            const exitC = this.cols - 2;
            const exitR = this.rows - 2;
            this.grid[exitR][exitC] = 0;
            this.grid[this.rows - 1][exitC] = 0;
            this.exit = { col: exitC, row: exitR };

            this.visitedPath = new Set(['1,1']);
        }

        isSolvable() {
            if (!this.grid || !this.player || !this.exit) return false;
            const queue = [[this.player.col, this.player.row]];
            const visited = new Set([`${this.player.col},${this.player.row}`]);
            const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];

            while (queue.length > 0) {
                const [cx, cy] = queue.shift();
                if (cx === this.exit.col && cy === this.exit.row) return true;

                for (const [dc, dr] of dirs) {
                    const nx = cx + dc;
                    const ny = cy + dr;
                    if (nx >= 0 && nx < this.cols && ny >= 0 && ny < this.rows) {
                        if (this.grid[ny][nx] === 0 && !visited.has(`${nx},${ny}`)) {
                            visited.add(`${nx},${ny}`);
                            queue.push([nx, ny]);
                        }
                    }
                }
            }
            return false;
        }

        start() {
            if (this.isRunning) return;
            this.isRunning = true;
            this.lastFrameTime = performance.now();
            this.initGrid();
            this.bindControls();
            this.loop();
        }

        stop() {
            this.isRunning = false;
            if (this.animFrame) {
                cancelAnimationFrame(this.animFrame);
                this.animFrame = null;
            }
            this.unbindControls();
        }

        bindControls() {
            this._onKeyDown = (e) => {
                if (!this.isRunning) return;
                const k = e.key ? e.key.toLowerCase() : '';
                let dc = 0;
                let dr = 0;
                if (k === 'arrowup' || k === 'z' || k === 'w') { dr = -1; }
                else if (k === 'arrowdown' || k === 's') { dr = 1; }
                else if (k === 'arrowleft' || k === 'q' || k === 'a') { dc = -1; }
                else if (k === 'arrowright' || k === 'd') { dc = 1; }

                if (dc !== 0 || dr !== 0) {
                    e.preventDefault();
                    this.activeKey = { dc, dr };
                    this.movePlayer(dc, dr);
                }
            };

            this._onKeyUp = (e) => {
                const k = e.key ? e.key.toLowerCase() : '';
                if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'z', 'q', 's', 'd', 'w', 'a'].includes(k)) {
                    this.activeKey = null;
                }
            };

            if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
                window.addEventListener('keydown', this._onKeyDown);
                window.addEventListener('keyup', this._onKeyUp);
            }

            const bindBtn = (id, dc, dr) => {
                if (typeof document === 'undefined') return;
                const btn = document.getElementById(id);
                if (!btn) return;

                btn.onpointerdown = (e) => {
                    e.preventDefault();
                    this.activeKey = { dc, dr };
                    this.movePlayer(dc, dr);
                };
                btn.onpointerup = (e) => {
                    e.preventDefault();
                    this.activeKey = null;
                };
                btn.onpointercancel = () => {
                    this.activeKey = null;
                };
            };

            bindBtn('maze-btn-up', 0, -1);
            bindBtn('maze-btn-down', 0, 1);
            bindBtn('maze-btn-left', -1, 0);
            bindBtn('maze-btn-right', 1, 0);
        }

        unbindControls() {
            if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
                if (this._onKeyDown) window.removeEventListener('keydown', this._onKeyDown);
                if (this._onKeyUp) window.removeEventListener('keyup', this._onKeyUp);
            }
            this.activeKey = null;
            if (typeof document !== 'undefined') {
                ['maze-btn-up', 'maze-btn-down', 'maze-btn-left', 'maze-btn-right'].forEach(id => {
                    const btn = document.getElementById(id);
                    if (btn) {
                        btn.onpointerdown = null;
                        btn.onpointerup = null;
                        btn.onpointercancel = null;
                        btn.onclick = null;
                    }
                });
            }
        }

        movePlayer(dc, dr) {
            const nc = this.player.col + dc;
            const nr = this.player.row + dr;

            if (nc >= 0 && nc < this.cols && nr >= 0 && nr < this.rows) {
                if (this.grid[nr][nc] === 0) {
                    const fw = this.firewalls.find(f => f.col === nc && f.row === nr);
                    if (fw && !fw.open) return;

                    this.player.col = nc;
                    this.player.row = nr;
                    this.visitedPath.add(`${nc},${nr}`);

                    if ((this.player.col === this.exit.col && this.player.row === this.exit.row) ||
                        (this.player.col === this.exit.col && this.player.row === this.rows - 1)) {
                        this.stop();
                        this.onWin();
                    }
                }
            }
        }

        update(dt) {
            this.timeRemaining = Math.max(0, this.timeRemaining - dt);
            this.onTick(this.timeRemaining);

            if (this.timeRemaining <= 0) {
                this.stop();
                this.onLose('timeout');
                return;
            }

            if (this.activeKey) {
                this.keyHoldTimer += dt;
                if (this.keyHoldTimer >= 0.08) {
                    this.keyHoldTimer = 0;
                    this.movePlayer(this.activeKey.dc, this.activeKey.dr);
                }
            } else {
                this.keyHoldTimer = 0;
            }

            for (const fw of this.firewalls) {
                fw.timer += dt;
                if (fw.timer >= fw.interval) {
                    fw.timer = 0;
                    fw.open = !fw.open;
                }
            }

            if (this.tracker) {
                this.tracker.moveTimer += dt;
                if (this.tracker.moveTimer >= this.tracker.interval) {
                    this.tracker.moveTimer = 0;
                    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
                    const validMoves = [];
                    for (const [dc, dr] of dirs) {
                        const tc = this.tracker.col + dc;
                        const tr = this.tracker.row + dr;
                        if (tc > 0 && tc < this.cols - 1 && tr > 0 && tr < this.rows - 1) {
                            if (this.grid[tr][tc] === 0) {
                                validMoves.push({ col: tc, row: tr });
                            }
                        }
                    }
                    if (validMoves.length > 0) {
                        validMoves.sort((a, b) => {
                            const distA = Math.hypot(a.col - this.player.col, a.row - this.player.row);
                            const distB = Math.hypot(b.col - this.player.col, b.row - this.player.row);
                            return (Math.random() < 0.65) ? (distA - distB) : (distB - distA);
                        });
                        this.tracker.col = validMoves[0].col;
                        this.tracker.row = validMoves[0].row;
                    }
                }
                if (this.tracker.col === this.player.col && this.tracker.row === this.player.row) {
                    this.player.col = 1;
                    this.player.row = 1;
                }
            }
        }

        render() {
            const ctx = this.ctx;
            if (!ctx || !this.canvas) return;

            const w = this.canvas.width;
            const h = this.canvas.height;
            const cw = this.cellW;
            const ch = this.cellH;

            ctx.fillStyle = '#05080c';
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#0a0f18';
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    if (this.grid[r][c] === 0) {
                        ctx.fillRect(c * cw, r * ch, cw, ch);
                    }
                }
            }

            ctx.fillStyle = 'rgba(0, 255, 135, 0.2)';
            for (const key of this.visitedPath) {
                const [vc, vr] = key.split(',').map(Number);
                ctx.fillRect(vc * cw + cw * 0.25, vr * ch + ch * 0.25, cw * 0.5, ch * 0.5);
            }

            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.lineWidth = 1;

            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    if (this.grid[r][c] === 1) {
                        ctx.fillRect(c * cw, r * ch, cw, ch);
                        ctx.strokeRect(c * cw, r * ch, cw, ch);
                    }
                }
            }

            for (const fw of this.firewalls) {
                ctx.fillStyle = fw.open ? 'rgba(0, 255, 135, 0.35)' : 'rgba(239, 68, 68, 0.85)';
                ctx.fillRect(fw.col * cw, fw.row * ch, cw, ch);
                if (!fw.open) {
                    ctx.fillStyle = '#ffffff';
                    ctx.font = `bold ${Math.max(10, Math.floor(cw * 0.7))}px monospace`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('✕', fw.col * cw + cw / 2, fw.row * ch + ch / 2);
                }
            }

            const drawArrowDown = (cx, cy, size, color) => {
                ctx.save();
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(cx - size * 0.5, cy - size * 0.4);
                ctx.lineTo(cx + size * 0.5, cy - size * 0.4);
                ctx.lineTo(cx, cy + size * 0.5);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            };

            drawArrowDown(1 * cw + cw / 2, 0 * ch + ch / 2, Math.min(cw, ch) * 0.9, '#00ff87');

            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 8;
            ctx.fillRect(this.exit.col * cw + 2, this.exit.row * ch + 2, cw - 4, ch - 4);
            ctx.shadowBlur = 0;

            drawArrowDown(this.exit.col * cw + cw / 2, (this.rows - 1) * ch + ch / 2, Math.min(cw, ch) * 0.9, '#38bdf8');

            if (this.tracker) {
                ctx.fillStyle = '#ef4444';
                ctx.shadowColor = '#ef4444';
                ctx.shadowBlur = 6;
                ctx.beginPath();
                ctx.arc(this.tracker.col * cw + cw / 2, this.tracker.row * ch + ch / 2, Math.min(cw, ch) * 0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            ctx.fillStyle = '#00ff87';
            ctx.shadowColor = '#00ff87';
            ctx.shadowBlur = 8;
            ctx.fillRect(this.player.col * cw + 2, this.player.row * ch + 2, cw - 4, ch - 4);
            ctx.shadowBlur = 0;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(this.player.col * cw + cw / 2 - 2, this.player.row * ch + ch / 2 - 2, 4, 4);
        }

        loop() {
            if (!this.isRunning) return;
            const now = performance.now();
            const dt = Math.min((now - this.lastFrameTime) / 1000, 0.1);
            this.lastFrameTime = now;

            this.update(dt);
            this.render();

            this.animFrame = requestAnimationFrame(() => this.loop());
        }
    }

    // =========================================================================
    // MINI-JEU 3 : FAUX CAPTCHA CORROMPU (DÉTECTION D'HUMANITÉ)
    // =========================================================================
    class CaptchaGame {
        constructor(options = {}) {
            this.difficulty = options.difficulty || 'medium';
            this.onWin = options.onWin || (() => {});
            this.onLose = options.onLose || (() => {});
            this.onTick = options.onTick || (() => {});

            this.isRunning = false;
            this.timer = null;
            this.swapTimer = null;
            this.selectedIndices = new Set();
            this.targetIndices = [];
            this.cards = [];

            if (this.difficulty === 'easy') {
                this.timeRemaining = 20.0;
                this.totalCards = 6;
                this.targetCount = 3;
            } else if (this.difficulty === 'hard') {
                this.timeRemaining = 12.0;
                this.totalCards = 9;
                this.targetCount = 5;
            } else {
                this.timeRemaining = 15.0;
                this.totalCards = 9;
                this.targetCount = 4;
            }
        }

        start() {
            this.isRunning = true;
            this.selectedIndices.clear();

            if (this.difficulty === 'easy') {
                this.timeRemaining = 20.0;
                this.totalCards = 6;
                this.targetCount = 3;
            } else if (this.difficulty === 'hard') {
                this.timeRemaining = 12.0;
                this.totalCards = 9;
                this.targetCount = 5;
            } else {
                this.timeRemaining = 15.0;
                this.totalCards = 9;
                this.targetCount = 4;
            }

            this.generateCards();
            this.renderGrid();

            const startTime = performance.now();
            this.timer = setInterval(() => {
                const elapsed = (performance.now() - startTime) / 1000;
                const remaining = Math.max(0, this.timeRemaining - elapsed);
                this.onTick(remaining, this.timeRemaining);

                if (remaining <= 0) {
                    this.stop();
                    this.onLose('timeout');
                }
            }, 100);

            if (this.difficulty !== 'easy') {
                const swapInterval = this.difficulty === 'hard' ? 2500 : 3500;
                this.swapTimer = setInterval(() => {
                    this.glitchSwap();
                }, swapInterval);
            }
        }

        stop() {
            this.isRunning = false;
            if (this.timer) { clearInterval(this.timer); this.timer = null; }
            if (this.swapTimer) { clearInterval(this.swapTimer); this.swapTimer = null; }
        }

        generateCards() {
            this.cards = [];
            this.targetIndices = [];

            const targetsPool = [
                { icon: '🛡️', label: 'Serveur Sain' },
                { icon: '🔒', label: 'Certificat SSL' },
                { icon: '⚡', label: 'Portail Décode' },
                { icon: '💾', label: 'Base PostgreSQL' },
                { icon: '🟢', label: 'Cluster Actif' }
            ];

            const decoysPool = [
                { icon: '👾', label: 'Bug Kernel' },
                { icon: '💀', label: 'Trojan Cheval' },
                { icon: '⚠️', label: 'Brèche 404' },
                { icon: '☣️', label: 'Surcharge RAM' },
                { icon: '🔥', label: 'Feu Incontrôlé' }
            ];

            for (let i = 0; i < this.targetCount; i++) {
                const item = targetsPool[i % targetsPool.length];
                this.cards.push({ isTarget: true, icon: item.icon, label: item.label });
            }

            const decoyCount = this.totalCards - this.targetCount;
            for (let i = 0; i < decoyCount; i++) {
                const item = decoysPool[i % decoysPool.length];
                this.cards.push({ isTarget: false, icon: item.icon, label: item.label });
            }

            for (let i = this.cards.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
            }

            this.cards.forEach((c, idx) => {
                if (c.isTarget) this.targetIndices.push(idx);
            });
        }

        renderGrid() {
            if (typeof document === 'undefined') return;
            const gridEl = document.getElementById('captcha-grid');
            const instructionEl = document.getElementById('captcha-instruction');
            if (!gridEl) return;

            gridEl.innerHTML = '';
            gridEl.style.gridTemplateColumns = 'repeat(3, 1fr)';

            if (instructionEl) {
                instructionEl.textContent = `Sélectionnez les ${this.targetCount} tuiles contenant un composant système SAIN (🛡️, 🔒, ⚡).`;
            }

            this.cards.forEach((c, idx) => {
                const cardEl = document.createElement('div');
                cardEl.className = 'captcha-card' + (this.selectedIndices.has(idx) ? ' selected' : '');
                cardEl.dataset.index = idx;
                cardEl.innerHTML = `<span class="captcha-icon">${c.icon}</span><span class="captcha-label">${c.label}</span>`;

                cardEl.onclick = () => {
                    if (!this.isRunning) return;
                    if (this.selectedIndices.has(idx)) {
                        this.selectedIndices.delete(idx);
                        cardEl.classList.remove('selected');
                    } else {
                        this.selectedIndices.add(idx);
                        cardEl.classList.add('selected');
                    }
                };
                gridEl.appendChild(cardEl);
            });
        }

        glitchSwap() {
            if (!this.isRunning || this.cards.length < 2) return;
            const i = Math.floor(Math.random() * this.cards.length);
            let j = Math.floor(Math.random() * this.cards.length);
            while (j === i) j = Math.floor(Math.random() * this.cards.length);

            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];

            this.targetIndices = [];
            this.cards.forEach((c, idx) => {
                if (c.isTarget) this.targetIndices.push(idx);
            });

            this.selectedIndices.clear();
            this.renderGrid();

            if (typeof document !== 'undefined') {
                const gridEl = document.getElementById('captcha-grid');
                if (gridEl) {
                    gridEl.classList.add('catastrophic-shake-screen');
                    setTimeout(() => gridEl.classList.remove('catastrophic-shake-screen'), 300);
                }
            }
        }

        validate() {
            if (!this.isRunning) return;

            const selectedArr = Array.from(this.selectedIndices);
            const allTargetsSelected = this.targetIndices.every(idx => this.selectedIndices.has(idx));
            const noDecoysSelected = selectedArr.every(idx => this.cards[idx] && this.cards[idx].isTarget);

            if (allTargetsSelected && noDecoysSelected && selectedArr.length === this.targetCount) {
                this.stop();
                this.onWin();
            } else {
                if (typeof document !== 'undefined') {
                    const feedback = document.getElementById('captcha-feedback');
                    if (feedback) {
                        feedback.textContent = '❌ Échec : Tuiles incorrectes. Identifiez tous les composants sains.';
                        feedback.className = 'captcha-feedback error';
                        feedback.classList.remove('hidden');
                        setTimeout(() => feedback.classList.add('hidden'), 2500);
                    }
                }
            }
        }
    }

    // =========================================================================
    // MINI-JEU 4 : LA MÉMOIRE DU KERNEL (SIMON SÉQUENTIEL AUDIO / VISUEL)
    // =========================================================================
    class KernelMemoryGame {
        constructor(options = {}) {
            this.difficulty = options.difficulty || 'medium';
            this.onWin = options.onWin || (() => {});
            this.onLose = options.onLose || (() => {});
            this.onStep = options.onStep || (() => {});

            this.sequence = [];
            this.playerIndex = 0;
            this.isPlayingDemo = false;
            this.isRunning = false;

            if (this.difficulty === 'easy') {
                this.sequenceLength = 3;
                this.demoTempo = 550;
            } else if (this.difficulty === 'hard') {
                this.sequenceLength = 7;
                this.demoTempo = 320;
            } else {
                this.sequenceLength = 5;
                this.demoTempo = 420;
            }

            this.notes = [261.63, 329.63, 392.00, 523.25];
            this.audioCtx = null;
        }

        initAudio() {
            try {
                if (!this.audioCtx && typeof window !== 'undefined') {
                    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                    if (AudioContextClass) this.audioCtx = new AudioContextClass();
                }
            } catch (e) {}
        }

        playTone(padIndex, duration = 0.25) {
            this.initAudio();
            if (!this.audioCtx) return;

            try {
                if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.isMuted === 'function' && window.GlitchAudio.isMuted()) {
                    return;
                }
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(this.notes[padIndex] || 440, this.audioCtx.currentTime);

                gain.gain.setValueAtTime(0.18, this.audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);

                osc.start();
                osc.stop(this.audioCtx.currentTime + duration);
            } catch (e) {}
        }

        start() {
            this.isRunning = true;
            this.playerIndex = 0;

            if (this.difficulty === 'easy') {
                this.sequenceLength = 3;
                this.demoTempo = 550;
            } else if (this.difficulty === 'hard') {
                this.sequenceLength = 7;
                this.demoTempo = 320;
            } else {
                this.sequenceLength = 5;
                this.demoTempo = 420;
            }

            this.sequence = [];
            for (let i = 0; i < this.sequenceLength; i++) {
                this.sequence.push(Math.floor(Math.random() * 4));
            }

            this.bindEvents();
            this.playDemoSequence();
        }

        stop() {
            this.isRunning = false;
            this.unbindEvents();
        }

        bindEvents() {
            if (typeof document === 'undefined') return;
            for (let i = 0; i < 4; i++) {
                const btn = document.getElementById(`simon-pad-${i}`);
                if (btn) {
                    btn.onclick = () => this.handlePadPress(i);
                }
            }

            this._onKeyDown = (e) => {
                if (!this.isRunning || this.isPlayingDemo) return;
                const k = e.key;
                if (k === '1' || k === 'a' || k === 'q') this.handlePadPress(0);
                if (k === '2' || k === 'z' || k === 'w') this.handlePadPress(1);
                if (k === '3' || k === 'e') this.handlePadPress(2);
                if (k === '4' || k === 'r') this.handlePadPress(3);
            };
            if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
                window.addEventListener('keydown', this._onKeyDown);
            }
        }

        unbindEvents() {
            if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function' && this._onKeyDown) {
                window.removeEventListener('keydown', this._onKeyDown);
            }
        }

        playDemoSequence() {
            this.isPlayingDemo = true;
            this.playerIndex = 0;

            if (typeof document !== 'undefined') {
                const statusEl = document.getElementById('simon-status');
                const stepEl = document.getElementById('simon-step-text');
                if (statusEl) statusEl.textContent = 'OBSERVEZ LA SÉQUENCE DU KERNEL...';
                if (stepEl) stepEl.textContent = `0 / ${this.sequenceLength}`;
            }

            let i = 0;
            const interval = setInterval(() => {
                if (!this.isRunning) { clearInterval(interval); return; }
                if (i >= this.sequence.length) {
                    clearInterval(interval);
                    this.isPlayingDemo = false;
                    if (typeof document !== 'undefined') {
                        const statusEl = document.getElementById('simon-status');
                        if (statusEl) statusEl.textContent = 'À VOUS DE JOUER ! REPRODUISEZ LA SÉQUENCE :';
                    }
                    return;
                }
                const pad = this.sequence[i];
                this.flashPad(pad);
                this.playTone(pad, 0.22);
                i++;
            }, this.demoTempo);
        }

        flashPad(padIndex) {
            if (typeof document === 'undefined') return;
            const btn = document.getElementById(`simon-pad-${padIndex}`);
            if (btn) {
                btn.classList.add('active');
                setTimeout(() => btn.classList.remove('active'), 250);
            }
        }

        handlePadPress(padIndex) {
            if (!this.isRunning || this.isPlayingDemo) return;

            this.flashPad(padIndex);
            this.playTone(padIndex, 0.2);

            if (padIndex === this.sequence[this.playerIndex]) {
                this.playerIndex++;
                if (typeof document !== 'undefined') {
                    const stepEl = document.getElementById('simon-step-text');
                    if (stepEl) stepEl.textContent = `${this.playerIndex} / ${this.sequenceLength}`;
                }

                if (this.playerIndex >= this.sequenceLength) {
                    this.stop();
                    this.onWin();
                }
            } else {
                if (typeof document !== 'undefined') {
                    const statusEl = document.getElementById('simon-status');
                    if (statusEl) statusEl.textContent = '❌ ERREUR DE SÉQUENCE ! RÉESSAYEZ...';
                }
                this.playTone(0, 0.5);

                setTimeout(() => {
                    if (this.isRunning) this.playDemoSequence();
                }, 800);
            }
        }
    }

    // =========================================================================
    // MINI-JEU 5 : LE DÉMINEUR EXPRESS (NETSWEEPER)
    // =========================================================================
    class MinesweeperGame {
        constructor(options = {}) {
            this.difficulty = options.difficulty || 'medium';
            this.onWin = options.onWin || (() => {});
            this.onLose = options.onLose || (() => {});
            this.onTick = options.onTick || (() => {});

            this.isRunning = false;
            this.timer = null;
            this.flagMode = false;
            this.firstClick = true;

            this.initGrid();
        }

        initGrid() {
            if (this.difficulty === 'easy') {
                this.size = 5; this.mineCount = 3; this.timeRemaining = 30.0;
            } else if (this.difficulty === 'hard') {
                this.size = 6; this.mineCount = 9; this.timeRemaining = 20.0;
            } else {
                this.size = 6; this.mineCount = 6; this.timeRemaining = 25.0;
            }

            this.flagsLeft = this.mineCount;
            this.board = [];
            for (let r = 0; r < this.size; r++) {
                this.board[r] = [];
                for (let c = 0; c < this.size; c++) {
                    this.board[r][c] = {
                        mine: false,
                        revealed: false,
                        flagged: false,
                        neighborMines: 0
                    };
                }
            }
        }

        placeMines(exemptR, exemptC) {
            let placed = 0;
            while (placed < this.mineCount) {
                const r = Math.floor(Math.random() * this.size);
                const c = Math.floor(Math.random() * this.size);
                if ((r === exemptR && c === exemptC) || this.board[r][c].mine) continue;
                this.board[r][c].mine = true;
                placed++;
            }

            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.board[r][c].mine) continue;
                    let count = 0;
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const nr = r + dr, nc = c + dc;
                            if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size) {
                                if (this.board[nr][nc].mine) count++;
                            }
                        }
                    }
                    this.board[r][c].neighborMines = count;
                }
            }
        }

        start() {
            this.isRunning = true;
            this.firstClick = true;
            this.initGrid();
            this.renderGrid();
            this.bindEvents();

            const startTime = performance.now();
            this.timer = setInterval(() => {
                const elapsed = (performance.now() - startTime) / 1000;
                const remaining = Math.max(0, this.timeRemaining - elapsed);
                this.onTick(remaining, this.timeRemaining);

                if (remaining <= 0) {
                    this.stop();
                    this.onLose('timeout');
                }
            }, 100);
        }

        stop() {
            this.isRunning = false;
            if (this.timer) { clearInterval(this.timer); this.timer = null; }
        }

        bindEvents() {
            if (typeof document === 'undefined') return;
            const toggleBtn = document.getElementById('minesweeper-mode-toggle');
            if (toggleBtn) {
                toggleBtn.onclick = () => {
                    this.flagMode = !this.flagMode;
                    toggleBtn.classList.toggle('flag-mode', this.flagMode);
                    const iconEl = document.getElementById('mode-toggle-icon');
                    const labelEl = document.getElementById('mode-toggle-label');
                    if (iconEl) iconEl.textContent = this.flagMode ? '🚩' : '🔍';
                    if (labelEl) labelEl.textContent = this.flagMode ? 'Drapeau' : 'Révéler';
                };
            }
        }

        renderGrid() {
            if (typeof document === 'undefined') return;
            const gridEl = document.getElementById('minesweeper-grid');
            const minesLeftEl = document.getElementById('minesweeper-mines-left');
            if (!gridEl) return;

            gridEl.innerHTML = '';
            gridEl.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;
            if (minesLeftEl) minesLeftEl.textContent = String(this.flagsLeft).padStart(2, '0');

            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const cell = this.board[r][c];
                    const cellEl = document.createElement('div');
                    cellEl.className = 'minesweeper-cell';
                    if (cell.revealed) {
                        cellEl.classList.add('revealed', `val-${cell.neighborMines}`);
                        cellEl.textContent = cell.neighborMines > 0 ? cell.neighborMines : '';
                    } else if (cell.flagged) {
                        cellEl.classList.add('flagged');
                        cellEl.textContent = '🚩';
                    }

                    cellEl.onclick = (e) => {
                        e.preventDefault();
                        if (!this.isRunning) return;
                        if (this.flagMode) {
                            this.toggleFlag(r, c);
                        } else {
                            this.revealCell(r, c);
                        }
                    };

                    cellEl.oncontextmenu = (e) => {
                        e.preventDefault();
                        if (!this.isRunning) return;
                        this.toggleFlag(r, c);
                    };

                    gridEl.appendChild(cellEl);
                }
            }
        }

        toggleFlag(r, c) {
            const cell = this.board[r][c];
            if (cell.revealed) return;
            cell.flagged = !cell.flagged;
            this.flagsLeft += cell.flagged ? -1 : 1;
            this.renderGrid();
        }

        revealCell(r, c) {
            const cell = this.board[r][c];
            if (cell.revealed || cell.flagged) return;

            if (this.firstClick) {
                this.firstClick = false;
                this.placeMines(r, c);
            }

            cell.revealed = true;

            if (cell.mine) {
                this.revealAllMines();
                setTimeout(() => {
                    this.stop();
                    this.onLose('exploded');
                }, 800);
                return;
            }

            if (cell.neighborMines === 0) {
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size) {
                            if (!this.board[nr][nc].revealed) {
                                this.revealCell(nr, nc);
                            }
                        }
                    }
                }
            }

            this.renderGrid();
            this.checkWinCondition();
        }

        revealAllMines() {
            if (typeof document === 'undefined') return;
            const gridEl = document.getElementById('minesweeper-grid');
            if (!gridEl) return;
            const cells = gridEl.querySelectorAll('.minesweeper-cell');

            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.board[r][c].mine) {
                        const idx = r * this.size + c;
                        if (cells[idx]) {
                            cells[idx].classList.add('mine');
                            cells[idx].textContent = '💣';
                        }
                    }
                }
            }
        }

        checkWinCondition() {
            let revealedCount = 0;
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.board[r][c].revealed) revealedCount++;
                }
            }
            const totalSafe = (this.size * this.size) - this.mineCount;
            if (revealedCount >= totalSafe) {
                this.stop();
                this.onWin();
            }
        }
    }

    // =========================================================================
    // DIRECTEUR GLOBAL DES 5 MINI-JEUX (MINIGAME DIRECTOR)
    // =========================================================================
    class MinigameDirector {
        constructor() {
            this.currentThreshold = null;
            this.currentDifficulty = 'medium';
            this.activeModal = null;
            this.lastGameType = null;

            this.platformerInstance = null;
            this.mazeInstance = null;
            this.captchaInstance = null;
            this.simonInstance = null;
            this.minesweeperInstance = null;
        }

        init() {
            this.bindGlobalActionButtons();
        }

        bindGlobalActionButtons() {
            if (typeof document === 'undefined') return;
            const bindBtn = (id, fn) => {
                const el = document.getElementById(id);
                if (el) el.onclick = fn;
            };

            bindBtn('btn-abandon-platformer', () => this.abandonChallenge('platformer'));
            bindBtn('btn-abandon-maze', () => this.abandonChallenge('maze'));
            bindBtn('btn-abandon-captcha', () => this.abandonChallenge('captcha'));
            bindBtn('btn-submit-captcha', () => {
                if (this.captchaInstance) this.captchaInstance.validate();
            });
            bindBtn('btn-abandon-simon', () => this.abandonChallenge('simon'));
            bindBtn('btn-abandon-minesweeper', () => this.abandonChallenge('minesweeper'));
            bindBtn('btn-abandon-code-challenge', () => this.abandonChallenge('code'));
        }

        getDifficulty(counter) {
            if (typeof counter !== 'number') {
                counter = 999999;
                if (typeof window !== 'undefined' && window.GameState && window.GameState.state && typeof window.GameState.state.counter === 'number') {
                    counter = window.GameState.state.counter;
                } else if (typeof localStorage !== 'undefined') {
                    const raw = localStorage.getItem('decodex_remaining_clicks');
                    if (raw) counter = parseInt(raw, 10);
                }
            }

            // Règle Melvin :
            // Facile : 999 999 à 700 000 clics
            // Moyen  : 699 999 à 400 000 clics
            // Difficile : < 400 000 clics
            if (counter >= 700000) return 'easy';
            if (counter >= 400000) return 'medium';
            return 'hard';
        }

        triggerEvent(threshold, forceType = null) {
            this.currentThreshold = threshold;
            this.currentDifficulty = this.getDifficulty(threshold);

            const availableGames = ['platformer', 'maze', 'captcha', 'simon', 'minesweeper'];
            let candidates = availableGames.filter(g => g !== this.lastGameType);
            if (candidates.length === 0) candidates = availableGames;

            const chosenType = forceType || candidates[Math.floor(Math.random() * candidates.length)];
            this.lastGameType = chosenType;

            if (typeof window !== 'undefined' && window.GameState && window.GameState.state) {
                window.GameState.state.minigameActive = true;
            }

            try {
                if (chosenType === 'platformer') {
                    this.openPlatformerModal(threshold, this.currentDifficulty);
                } else if (chosenType === 'maze') {
                    this.openMazeModal(threshold, this.currentDifficulty);
                } else if (chosenType === 'captcha') {
                    this.openCaptchaModal(threshold, this.currentDifficulty);
                } else if (chosenType === 'simon') {
                    this.openSimonModal(threshold, this.currentDifficulty);
                } else if (chosenType === 'minesweeper') {
                    this.openMinesweeperModal(threshold, this.currentDifficulty);
                }
            } catch (err) {
                if (typeof window !== 'undefined' && window.GameState && window.GameState.state) {
                    window.GameState.state.minigameActive = false;
                }
            }
        }

        openPlatformerModal(threshold, difficulty) {
            if (typeof document === 'undefined') return;
            const modal = document.getElementById('platformer-modal');
            const canvas = document.getElementById('platformer-canvas');
            if (!modal || !canvas) return;

            this.activeModal = 'platformer';
            modal.classList.remove('hidden');

            const diffLabel = difficulty === 'easy' ? 'FACILE' : (difficulty === 'hard' ? 'DIFFICILE' : 'MOYEN');
            const badgeEl = document.getElementById('platformer-badge');
            if (badgeEl) badgeEl.textContent = `⚡ PALIER ${threshold.toLocaleString('fr-FR')} CLICS : ÉVASION DU KERNEL (${diffLabel})`;

            if (this.platformerInstance) this.platformerInstance.stop();

            this.platformerInstance = new PlatformerGame(canvas, {
                threshold: threshold,
                difficulty: difficulty,
                onWin: () => this.onGameSuccess(threshold, 25),
                onLose: (reason) => this.onGameFailure(threshold, reason),
                onTick: (remaining) => {
                    const timerEl = document.getElementById('platformer-timer-text');
                    const fillEl = document.getElementById('platformer-timer-fill');
                    if (timerEl) timerEl.textContent = `${remaining.toFixed(1)}s`;
                    const maxTime = (this.mazeInstance && this.mazeInstance.initialTime) ? this.mazeInstance.initialTime : (difficulty === 'easy' ? 40.0 : 35.0);
                    if (fillEl) fillEl.style.width = `${(remaining / maxTime) * 100}%`;
                }
            });
            this.platformerInstance.start();
        }

        openMazeModal(threshold, difficulty) {
            if (typeof document === 'undefined') return;
            const modal = document.getElementById('maze-modal');
            const canvas = document.getElementById('maze-canvas');
            if (!modal || !canvas) return;

            this.activeModal = 'maze';
            modal.classList.remove('hidden');

            const diffLabel = difficulty === 'easy' ? 'FACILE' : (difficulty === 'hard' ? 'DIFFICILE' : 'MOYEN');
            const badgeEl = document.getElementById('maze-badge');
            if (badgeEl) badgeEl.textContent = `⚡ PALIER ${threshold.toLocaleString('fr-FR')} CLICS : LABYRINTHE PARE-FEU (${diffLabel})`;

            if (this.mazeInstance) this.mazeInstance.stop();

            this.mazeInstance = new MazeGame(canvas, {
                difficulty: difficulty,
                onWin: () => this.onGameSuccess(threshold, 20),
                onLose: (reason) => this.onGameFailure(threshold, reason),
                onTick: (remaining) => {
                    const timerEl = document.getElementById('maze-timer-text');
                    const fillEl = document.getElementById('maze-timer-fill');
                    if (timerEl) timerEl.textContent = `${remaining.toFixed(1)}s`;
                    const maxTime = (this.mazeInstance && this.mazeInstance.initialTime) ? this.mazeInstance.initialTime : (difficulty === 'easy' ? 40.0 : 35.0);
                    if (fillEl) fillEl.style.width = `${(remaining / maxTime) * 100}%`;
                }
            });
            this.mazeInstance.start();
        }

        openCaptchaModal(threshold, difficulty) {
            if (typeof document === 'undefined') return;
            const modal = document.getElementById('captcha-modal');
            if (!modal) return;

            this.activeModal = 'captcha';
            modal.classList.remove('hidden');

            const diffLabel = difficulty === 'easy' ? 'FACILE' : (difficulty === 'hard' ? 'DIFFICILE' : 'MOYEN');
            const badgeEl = document.getElementById('captcha-badge');
            if (badgeEl) badgeEl.textContent = `🤖 PALIER ${threshold.toLocaleString('fr-FR')} CLICS : CAPTCHA DÉVIANT (${diffLabel})`;

            if (this.captchaInstance) this.captchaInstance.stop();

            this.captchaInstance = new CaptchaGame({
                difficulty: difficulty,
                onWin: () => this.onGameSuccess(threshold, 15),
                onLose: (reason) => this.onGameFailure(threshold, reason),
                onTick: (remaining, maxTime) => {
                    const timerEl = document.getElementById('captcha-timer-text');
                    const fillEl = document.getElementById('captcha-timer-fill');
                    if (timerEl) timerEl.textContent = `${remaining.toFixed(1)}s`;
                    if (fillEl) fillEl.style.width = `${(remaining / maxTime) * 100}%`;
                }
            });
            this.captchaInstance.start();
        }

        openSimonModal(threshold, difficulty) {
            if (typeof document === 'undefined') return;
            const modal = document.getElementById('simon-modal');
            if (!modal) return;

            this.activeModal = 'simon';
            modal.classList.remove('hidden');

            const diffLabel = difficulty === 'easy' ? 'FACILE' : (difficulty === 'hard' ? 'DIFFICILE' : 'MOYEN');
            const badgeEl = document.getElementById('simon-badge');
            if (badgeEl) badgeEl.textContent = `🧠 PALIER ${threshold.toLocaleString('fr-FR')} CLICS : MÉMOIRE KERNEL (${diffLabel})`;

            if (this.simonInstance) this.simonInstance.stop();

            this.simonInstance = new KernelMemoryGame({
                difficulty: difficulty,
                onWin: () => this.onGameSuccess(threshold, 20),
                onLose: (reason) => this.onGameFailure(threshold, reason)
            });
            this.simonInstance.start();
        }

        openMinesweeperModal(threshold, difficulty) {
            if (typeof document === 'undefined') return;
            const modal = document.getElementById('minesweeper-modal');
            if (!modal) return;

            this.activeModal = 'minesweeper';
            modal.classList.remove('hidden');

            const diffLabel = difficulty === 'easy' ? 'FACILE' : (difficulty === 'hard' ? 'DIFFICILE' : 'MOYEN');
            const badgeEl = document.getElementById('minesweeper-badge');
            if (badgeEl) badgeEl.textContent = `💣 PALIER ${threshold.toLocaleString('fr-FR')} CLICS : DÉMINEUR EXPRESS (${diffLabel})`;

            if (this.minesweeperInstance) this.minesweeperInstance.stop();

            this.minesweeperInstance = new MinesweeperGame({
                difficulty: difficulty,
                onWin: () => this.onGameSuccess(threshold, 25),
                onLose: (reason) => this.onGameFailure(threshold, reason),
                onTick: (remaining, maxTime) => {
                    const timerEl = document.getElementById('minesweeper-timer-text');
                    const fillEl = document.getElementById('minesweeper-timer-fill');
                    if (timerEl) timerEl.textContent = `${remaining.toFixed(1)}s`;
                    if (fillEl) fillEl.style.width = `${(remaining / maxTime) * 100}%`;
                }
            });
            this.minesweeperInstance.start();
        }

        onGameSuccess(threshold, points = 20) {
            setTimeout(() => {
                this.closeModal();
                if (typeof window !== 'undefined' && window.GameState && typeof window.GameState.handle100kEventSuccess === 'function') {
                    window.GameState.handle100kEventSuccess(threshold, points);
                }
            }, 450);
        }

        onGameFailure(threshold, reason) {
            setTimeout(() => {
                this.closeModal();
                if (typeof window !== 'undefined' && window.GameState && typeof window.GameState.handle100kEventFailure === 'function') {
                    window.GameState.handle100kEventFailure(threshold, reason);
                }
            }, 550);
        }

        abandonChallenge(type) {
            this.closeModal();
            if (typeof window !== 'undefined' && window.GameState && typeof window.GameState.handle100kEventFailure === 'function') {
                window.GameState.handle100kEventFailure(this.currentThreshold, 'abandon');
            }
        }

        closeModal() {
            if (this.platformerInstance) { this.platformerInstance.stop(); this.platformerInstance = null; }
            if (this.mazeInstance) { this.mazeInstance.stop(); this.mazeInstance = null; }
            if (this.captchaInstance) { this.captchaInstance.stop(); this.captchaInstance = null; }
            if (this.simonInstance) { this.simonInstance.stop(); this.simonInstance = null; }
            if (this.minesweeperInstance) { this.minesweeperInstance.stop(); this.minesweeperInstance = null; }

            if (typeof document !== 'undefined') {
                const modals = ['code-challenge-modal', 'platformer-modal', 'maze-modal', 'captcha-modal', 'simon-modal', 'minesweeper-modal'];
                modals.forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.classList.add('hidden');
                });
            }

            this.activeModal = null;
            if (typeof window !== 'undefined' && window.GameState && window.GameState.state) {
                window.GameState.state.minigameActive = false;
            }
        }
    }

    const minigameDirectorInstance = new MinigameDirector();

    global.MinigameDirector = minigameDirectorInstance;
    global.CHALLENGES_100K = CHALLENGES_100K;
    global.evaluateJsCode = evaluateJsCode;
    global.evaluatePhpCode = evaluatePhpCode;
    global.PlatformerGame = PlatformerGame;
    global.MazeGame = MazeGame;
    global.CaptchaGame = CaptchaGame;
    global.KernelMemoryGame = KernelMemoryGame;
    global.MinesweeperGame = MinesweeperGame;

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            MinigameDirector: minigameDirectorInstance,
            CHALLENGES_100K,
            evaluateJsCode,
            evaluatePhpCode,
            PlatformerGame,
            MazeGame,
            CaptchaGame,
            KernelMemoryGame,
            MinesweeperGame
        };
    }

    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
            minigameDirectorInstance.init();
        });
    }

})(typeof window !== 'undefined' ? window : global);
