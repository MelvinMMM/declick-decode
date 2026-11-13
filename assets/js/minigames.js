/**
 * Minigames & 100K Events Module for Décliqueur (.decodex)
 * - Paliers tous les 100 000 clics (900k à 100k)
 * - 70% Défis de Code (Choix libre du joueur entre JavaScript et PHP)
 * - 30% Mini-Jeu Plateformer 2D Canvas (Escape the Kernel - Finissable en 30s)
 * - Malus en cas d'échec : +1 000 clics au compteur
 * - Non-répétition garantie : un palier échoué ou réussi n'est JAMAIS rejoué
 */

(function (global) {
    'use strict';

    // =========================================================================
    // 1. DÉFINITION DES 9 DÉFIS DE CODE (PALIERS 900K À 100K)
    // RÈGLE SOUVERAINE MELVIN : Aucun code pré-rempli, aucune fonction pré-écrite.
    // Le joueur écrit lui-même la fonction de A à Z.
    // =========================================================================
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

    // =========================================================================
    // 2. ÉVALUATEURS DE CODE (JS & PHP SÉCURISÉS)
    // =========================================================================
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
            // Création de la fonction dans une portée contrôlée
            const factory = new Function(`"use strict"; ${codeStr}; return (typeof ${fnName} === 'function') ? ${fnName} : null;`);
            const userFn = factory();
            if (typeof userFn !== 'function') {
                return { success: false, error: `La fonction '${fnName}' n'a pas été déclarée correctement.` };
            }

            const results = [];
            for (let i = 0; i < tests.length; i++) {
                const t = tests[i];
                // Cloner les arguments pour éviter toute mutation involontaire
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
        // 1. Vérification syntaxique minimale PHP
        const fnRegex = new RegExp(`function\\s+${fnName}\\s*\\(`, 'i');
        if (!fnRegex.test(codeStr)) {
            return { success: false, error: `La fonction PHP 'function ${fnName}(...)' est introuvable dans ton code.` };
        }

        try {
            // 2. Transpilation client-side rapide pour les fonctions demandées
            let jsEquivalent = codeStr
                .replace(/<\?php/g, '')
                .replace(/\?>/g, '')
                .replace(/\$([a-zA-Z0-9_]+)/g, '$1') // $var -> var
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

    // =========================================================================
    // 3. MINI-JEU PLATEFORMER 2D CANVAS : "ESCAPE THE KERNEL" (30S MAX)
    // =========================================================================
    class PlatformerGame {
        constructor(canvas, options = {}) {
            this.canvas = canvas;
            this.ctx = (canvas && typeof canvas.getContext === 'function') ? canvas.getContext('2d') : null;
            this.onWin = options.onWin || (() => {});
            this.onLose = options.onLose || (() => {});
            this.onTick = options.onTick || (() => {});

            this.threshold = options.threshold || 900000;
            this.timeRemaining = 30.0;
            this.isRunning = false;
            this.animFrame = null;
            this.lastFrameTime = 0;

            // Contrôles
            this.keys = { left: false, right: false, up: false };

            // Joueur (Byte Runner)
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

            // Plateformes selon le palier (Difficulté progressive - RÈGLE SOUVERAINE MELVIN)
            // Plus de simple escalier passif : plateformes mouvantes (H & V), friables et barres rouges mouvantes
            const isHard = this.threshold <= 300000;
            const isMedium = this.threshold <= 600000 && !isHard;

            if (isHard) {
                // Paliers 300k, 200k, 100k : Niveau Expert Kernel Panic
                this.platforms = [
                    { x: 10, y: 245, w: 60, h: 14, type: 'solid' },
                    { x: 95, y: 210, w: 55, h: 14, type: 'crumbling', crumbleTimer: 0, respawnTimer: 0, collapsed: false },
                    { x: 170, y: 180, w: 50, h: 14, type: 'moving', vx: 1.2, minX: 160, maxX: 200 },
                    { x: 260, y: 150, w: 55, h: 14, type: 'moving-v', vy: 1.4, minY: 110, maxY: 180 },
                    { x: 350, y: 130, w: 55, h: 14, type: 'crumbling', crumbleTimer: 0, respawnTimer: 0, collapsed: false },
                    { x: 460, y: 95, w: 85, h: 16, type: 'solid' }
                ];
                // RÈGLE SOUVERAINE MELVIN : Les barres rouges verticales se déplacent DE HAUT EN BAS (axe vertical Y)
                this.hazards = [
                    { x: 228, y: 90, w: 12, h: 75, vy: 1.8, minY: 50, maxY: 165, active: true, blinkTimer: 0 },
                    { x: 420, y: 70, w: 12, h: 75, vy: 1.8, minY: 40, maxY: 145, active: true, blinkTimer: 0 }
                ];
            } else if (isMedium) {
                // Paliers 600k, 500k, 400k : Niveau Intermédiaire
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
                // Paliers 900k, 800k, 700k : Niveau Débutant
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

            // Objectif : Portail d'extraction sur la plateforme finale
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
            if (this._onKeyDown) window.removeEventListener('keydown', this._onKeyDown);
            if (this._onKeyUp) window.removeEventListener('keyup', this._onKeyUp);
        }

        update(dt) {
            // Décompte chrono 30s
            this.timeRemaining = Math.max(0, this.timeRemaining - dt);
            this.onTick(this.timeRemaining);

            if (this.timeRemaining <= 0) {
                this.stop();
                this.onLose('timeout');
                return;
            }

            const p = this.player;

            // Déplacement horizontal
            p.vx = 0;
            if (this.keys.left) p.vx = -p.speed;
            if (this.keys.right) p.vx = p.speed;

            // Saut
            if (this.keys.up && p.onGround) {
                p.vy = p.jumpPower;
                p.onGround = false;
                this.spawnParticles(p.x + p.w / 2, p.y + p.h, 6, '#00ff87');
            }

            // Gravité
            p.vy += p.gravity;
            if (p.vy > 9) p.vy = 9;

            // Application déplacement X & collisions plateformes
            p.x += p.vx;
            // Limites latérales de l'écran
            if (p.x < 0) p.x = 0;
            if (p.x + p.w > this.canvas.width) p.x = this.canvas.width - p.w;

            // Application déplacement Y & collisions
            p.y += p.vy;
            p.onGround = false;

            // Mise à jour plateformes mouvantes (horizontales & verticales)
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
                    // Phase 1 : Le joueur est dessus, la plateforme tremble avant de disparaître
                    if (plat.crumbleTimer > 0 && !plat.collapsed) {
                        plat.crumbleTimer += dt;
                        if (plat.crumbleTimer > 0.55) {
                            plat.collapsed = true;
                            plat.respawnTimer = 1.4; // RÈGLE SOUVERAINE MELVIN : Disparaît puis revient après 1.4s
                            this.spawnParticles(plat.x + plat.w / 2, plat.y + plat.h / 2, 8, '#f59e0b');
                        }
                    }
                    // Phase 2 : RÈGLE SOUVERAINE MELVIN : La plateforme réapparaît après son délai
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

            // Collision plateformes (uniquement en retombant par le haut)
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

            // Chute dans le vide (respawn immédiat)
            if (p.y > this.canvas.height + 30) {
                this.respawnPlayer();
            }

            // RÈGLE SOUVERAINE MELVIN : Les barres rouges verticales se déplacent STRICTEMENT DE HAUT EN BAS (axe vertical Y)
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

                // Collision mortelle avec le laser
                if (
                    p.x + p.w > h.x &&
                    p.x < h.x + h.w &&
                    p.y + p.h > h.y &&
                    p.y < h.y + h.h
                ) {
                    this.respawnPlayer();
                }
            });

            // Vérification Victoire : Atteindre le portail d'extraction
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

            // Particules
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

            // RÈGLE SOUVERAINE MELVIN : Réinitialise instantanément toutes les plateformes friables au respawn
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

            // Fond cyberpunk avec quadrillage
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

            // Rendu Plateformes
            this.platforms.forEach(plat => {
                if (plat.collapsed) {
                    // Indication visuelle si la plateforme orange est sur le point de réapparaître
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
                        ctx.fillStyle = '#ef4444'; // rouge clignotant avant effondrement
                    } else {
                        ctx.fillStyle = '#f59e0b'; // ambre instable
                    }
                } else if (plat.type === 'moving') {
                    ctx.fillStyle = '#a855f7'; // violet néon plateforme horizontale
                } else if (plat.type === 'moving-v') {
                    ctx.fillStyle = '#06b6d4'; // cyan néon ascenseur vertical
                } else {
                    ctx.fillStyle = '#10b981'; // vert néon solide
                }
                ctx.fillRect(drawX, drawY, plat.w, plat.h);

                // Bord supérieur néon lumineux
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(drawX, drawY, plat.w, 2);
                ctx.restore();
            });

            // Rendu Pièges (Barres rouges verticales mouvantes & pulsantes - RÈGLE SOUVERAINE MELVIN)
            this.hazards.forEach(haz => {
                if (haz.active) {
                    ctx.save();
                    // Lueur néon rouge diffuse intense
                    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
                    ctx.shadowColor = '#ff2222';
                    ctx.shadowBlur = 14;
                    ctx.fillRect(haz.x, haz.y, haz.w, haz.h);

                    // Cœur laser blanc au centre du rayon
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(haz.x + haz.w / 2 - 1, haz.y, 2, haz.h);

                    // Émetteurs cybernétiques haut et bas
                    ctx.fillStyle = '#7f1d1d';
                    ctx.shadowBlur = 0;
                    ctx.fillRect(haz.x - 2, haz.y - 3, haz.w + 4, 3);
                    ctx.fillRect(haz.x - 2, haz.y + haz.h, haz.w + 4, 3);
                    ctx.restore();
                }
            });

            // Rendu Portail d'extraction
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

            // Rendu Joueur (Byte Runner)
            const p = this.player;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.fillRect(p.x, p.y, p.w, p.h);
            // Yeux pixélisés
            ctx.fillStyle = '#05080c';
            ctx.shadowBlur = 0;
            ctx.fillRect(p.x + (p.vx < 0 ? 2 : 8), p.y + 4, 3, 3);
            ctx.fillRect(p.x + (p.vx < 0 ? 7 : 12), p.y + 4, 3, 3);

            // Rendu Particules
            this.particles.forEach(part => {
                ctx.fillStyle = part.color;
                ctx.globalAlpha = part.life;
                ctx.fillRect(part.x, part.y, 3, 3);
            });
            ctx.globalAlpha = 1.0;

            // Affichage du Chronomètre 30s sur le Canvas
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
    // 4. GESTIONNAIRE D'ORCHESTRATION DES ÉVÉNEMENTS 100K (MINIGAMES DIRECTOR)
    // =========================================================================
    class MinigameDirector {
        constructor() {
            this.activeModal = null;
            this.currentThreshold = null;
            this.currentLanguage = 'js'; // 'js' ou 'php' au choix du joueur
            this.platformerInstance = null;
        }

        init() {
            this.setupDOMElements();
        }

        setupDOMElements() {
            if (typeof document === 'undefined') return;

            // Liaison onglets JS / PHP
            const tabJs = document.getElementById('tab-code-js');
            const tabPhp = document.getElementById('tab-code-php');
            if (tabJs && tabPhp) {
                tabJs.onclick = () => this.switchLanguage('js');
                tabPhp.onclick = () => this.switchLanguage('php');
            }

            // Boutons d'action Défi de Code
            const btnRun = document.getElementById('btn-run-code-challenge');
            if (btnRun) {
                btnRun.onclick = () => this.executeCodeSubmission();
            }

            const btnAbandonCode = document.getElementById('btn-abandon-code-challenge');
            if (btnAbandonCode) {
                btnAbandonCode.onclick = () => this.abandonChallenge('code');
            }

            // Boutons d'action Plateformer
            const btnAbandonPlatformer = document.getElementById('btn-abandon-platformer');
            if (btnAbandonPlatformer) {
                btnAbandonPlatformer.onclick = () => this.abandonChallenge('platformer');
            }

            // Contrôles tactiles à l'écran pour mobile
            const btnLeft = document.getElementById('plat-touch-left');
            const btnRight = document.getElementById('plat-touch-right');
            const btnJump = document.getElementById('plat-touch-jump');

            if (btnLeft && btnRight && btnJump) {
                const bindTouch = (el, key) => {
                    const press = (e) => {
                        e.preventDefault();
                        if (this.platformerInstance) this.platformerInstance.keys[key] = true;
                    };
                    const release = (e) => {
                        e.preventDefault();
                        if (this.platformerInstance) this.platformerInstance.keys[key] = false;
                    };
                    el.addEventListener('touchstart', press, { passive: false });
                    el.addEventListener('touchend', release, { passive: false });
                    el.addEventListener('mousedown', press);
                    el.addEventListener('mouseup', release);
                };
                bindTouch(btnLeft, 'left');
                bindTouch(btnRight, 'right');
                bindTouch(btnJump, 'up');
            }
        }

        switchLanguage(lang) {
            this.currentLanguage = lang;
            const tabJs = document.getElementById('tab-code-js');
            const tabPhp = document.getElementById('tab-code-php');
            const editor = document.getElementById('code-challenge-editor');

            if (tabJs) tabJs.classList.toggle('active', lang === 'js');
            if (tabPhp) tabPhp.classList.toggle('active', lang === 'php');

            // RÈGLE SOUVERAINE MELVIN : Aucun code pré-rempli, aucun template, aucun 'Écris ton code ici'
            // Le joueur tape lui-même sa fonction de A à Z dans un éditeur 100% vierge
            if (editor) {
                editor.placeholder = '';
            }

            const langBadge = document.getElementById('code-lang-indicator');
            if (langBadge) {
                langBadge.textContent = lang === 'js' ? 'JAVASCRIPT ES6' : 'PHP 8.2';
            }
        }

        triggerEvent(threshold, forceType = null) {
            this.currentThreshold = threshold;
            const ch = CHALLENGES_100K[threshold];
            if (!ch) return;

            // RÈGLE SOUVERAINE MELVIN : Ratio 70% Défi de Code / 30% Plateformer 2D
            let eventType = forceType;
            if (!eventType) {
                eventType = Math.random() < 0.70 ? 'code' : 'platformer';
            }

            if (window.GameState && window.GameState.state) {
                window.GameState.state.minigameActive = true;
            }

            if (eventType === 'code') {
                this.openCodeChallengeModal(threshold);
            } else {
                this.openPlatformerModal(threshold);
            }
        }

        openCodeChallengeModal(threshold) {
            const ch = CHALLENGES_100K[threshold];
            if (!ch) return;

            const modal = document.getElementById('code-challenge-modal');
            if (!modal) return;

            this.activeModal = 'code';

            // Injection des textes
            const badgeEl = document.getElementById('code-challenge-badge');
            const titleEl = document.getElementById('code-challenge-title');
            const descEl = document.getElementById('code-challenge-desc');
            const pointsEl = document.getElementById('code-challenge-points');
            const consoleEl = document.getElementById('code-challenge-console');
            const editor = document.getElementById('code-challenge-editor');

            if (badgeEl) badgeEl.textContent = ch.badge;
            if (titleEl) titleEl.textContent = `${ch.title} (${ch.level})`;
            if (descEl) descEl.innerHTML = ch.desc;
            if (pointsEl) pointsEl.textContent = `+${ch.points} PTS`;
            if (consoleEl) {
                consoleEl.textContent = 'En attente d\'exécution... Écris ta fonction puis clique sur "Exécuter & Valider".';
                consoleEl.className = 'code-console-output waiting';
            }

            // RÈGLE SOUVERAINE MELVIN : Aucun code pré-rempli, aucun template, aucun 'Écris ton code ici'
            if (editor) {
                editor.value = '';
                editor.placeholder = '';
            }

            this.switchLanguage(this.currentLanguage || 'js');
            modal.classList.remove('hidden');
        }

        openPlatformerModal(threshold) {
            const modal = document.getElementById('platformer-modal');
            const canvas = document.getElementById('platformer-canvas');
            if (!modal || !canvas) return;

            this.activeModal = 'platformer';
            modal.classList.remove('hidden');

            const badgeEl = document.getElementById('platformer-badge');
            if (badgeEl) badgeEl.textContent = `⚡ PALIER ${threshold.toLocaleString('fr-FR')} CLICS : ÉVASION DU KERNEL`;

            if (this.platformerInstance) {
                this.platformerInstance.stop();
            }

            this.platformerInstance = new PlatformerGame(canvas, {
                threshold: threshold,
                onWin: () => {
                    this.onPlatformerSuccess();
                },
                onLose: (reason) => {
                    this.onPlatformerFailure(reason);
                },
                onTick: (remaining) => {
                    const timerEl = document.getElementById('platformer-timer-text');
                    const fillEl = document.getElementById('platformer-timer-fill');
                    if (timerEl) timerEl.textContent = `${remaining.toFixed(1)}s`;
                    if (fillEl) fillEl.style.width = `${(remaining / 30.0) * 100}%`;
                }
            });

            this.platformerInstance.start();
        }

        executeCodeSubmission() {
            const ch = CHALLENGES_100K[this.currentThreshold];
            const editor = document.getElementById('code-challenge-editor');
            const consoleEl = document.getElementById('code-challenge-console');
            if (!ch || !editor || !consoleEl) return;

            const rawCode = editor.value || '';
            const code = rawCode.trim();
            if (!code) {
                consoleEl.textContent = '❌ La zone de saisie est vide. Écris ta fonction avant de valider.';
                consoleEl.className = 'code-console-output error';
                return;
            }

            const lang = this.currentLanguage;
            const spec = lang === 'js' ? ch.js : ch.php;

            let result;
            if (lang === 'js') {
                result = evaluateJsCode(code, spec.fnName, spec.tests);
            } else {
                result = evaluatePhpCode(code, spec.fnName, spec.tests);
            }

            if (result.success) {
                consoleEl.textContent = result.message;
                consoleEl.className = 'code-console-output success';
                setTimeout(() => {
                    this.closeModal();
                    if (window.GameState && typeof window.GameState.handle100kEventSuccess === 'function') {
                        window.GameState.handle100kEventSuccess(this.currentThreshold, ch.points);
                    }
                }, 1200);
            } else {
                consoleEl.textContent = `❌ ${result.error}`;
                consoleEl.className = 'code-console-output error';
            }
        }

        onPlatformerSuccess() {
            setTimeout(() => {
                this.closeModal();
                if (window.GameState && typeof window.GameState.handle100kEventSuccess === 'function') {
                    window.GameState.handle100kEventSuccess(this.currentThreshold, 25);
                }
            }, 500);
        }

        onPlatformerFailure(reason) {
            setTimeout(() => {
                this.closeModal();
                if (window.GameState && typeof window.GameState.handle100kEventFailure === 'function') {
                    window.GameState.handle100kEventFailure(this.currentThreshold, reason);
                }
            }, 600);
        }

        abandonChallenge(type) {
            this.closeModal();
            if (window.GameState && typeof window.GameState.handle100kEventFailure === 'function') {
                window.GameState.handle100kEventFailure(this.currentThreshold, 'abandon');
            }
        }

        closeModal() {
            if (this.platformerInstance) {
                this.platformerInstance.stop();
                this.platformerInstance = null;
            }
            const modalCode = document.getElementById('code-challenge-modal');
            const modalPlat = document.getElementById('platformer-modal');
            if (modalCode) modalCode.classList.add('hidden');
            if (modalPlat) modalPlat.classList.add('hidden');

            this.activeModal = null;
            if (window.GameState && window.GameState.state) {
                window.GameState.state.minigameActive = false;
            }
        }
    }

    const minigameDirectorInstance = new MinigameDirector();

    // Export universel (Browser window + CommonJS pour les tests unitaires)
    global.MinigameDirector = minigameDirectorInstance;
    global.CHALLENGES_100K = CHALLENGES_100K;
    global.evaluateJsCode = evaluateJsCode;
    global.evaluatePhpCode = evaluatePhpCode;
    global.PlatformerGame = PlatformerGame;

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            MinigameDirector: minigameDirectorInstance,
            CHALLENGES_100K,
            evaluateJsCode,
            evaluatePhpCode,
            PlatformerGame
        };
    }

    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
            minigameDirectorInstance.init();
        });
    }

})(typeof window !== 'undefined' ? window : global);

