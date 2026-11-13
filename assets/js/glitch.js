'use strict';

// RÈGLE SOUVERAINE MELVIN : LES 4 ÉLÉMENTS DOIVENT RESTER STRICTEMENT LISIBLES ET PROTÉGÉS :
// 1. Le nombre de clics restants
// 2. Le bouton de déconnexion
// 3. Le bouton de son / musique
// 4. Le bouton des paramètres du jeu
function isProtectedElement(el) {
    if (!el || !((typeof Element !== 'undefined' && el instanceof Element) || (typeof el === 'object' && el.nodeType === 1))) return false;
    const protectedSelector = [
        '#clicks-count',
        '#counter-value',
        '#card-parrainage',
        '.parrainage-card',
        '.parrainage-amount-wrap',
        '.clicks-card',
        '.stat-card-clicks',
        '#card-clicks-remaining',
        '#logout-btn',
        '.btn-logout-session',
        '#btn-logout',
        '#btn-admin-direct-logout',
        '.btn-logout',
        '#btn-music-toggle',
        '.btn-music-toggle',
        '#audio-toggle-btn',
        'a[href="settings.html"]',
        'a[href*="settings"]',
        '#btn-settings',
        '.btn-settings-header',
        '#nav-settings-btn',
        '.nav-settings-item',
        // RÈGLE SOUVERAINE MELVIN : LE BOUTON ET LE DOCUMENT "MES DOCUMENTS" (DÉROGATIONS CLANDESTINES)
        '#nav-btn-documents',
        '.nav-item-documents',
        '#derogation-modal',
        '.derogation-box',
        '.derogation-stamp',
        '.derogation-header',
        '#derogation-title',
        '.derogation-subtitle',
        '.derogation-lore',
        '.derogation-options',
        '.derogation-btn',
        '#btn-derogation-clicks',
        '#btn-derogation-rift',
        '#btn-derogation-clean',
        '#btn-derogation-close',
        '#btn-derogation-dismiss'
    ].join(', ');

    try {
        if (el.matches && el.matches(protectedSelector)) return true;
        if (el.closest && el.closest(protectedSelector)) return true;
    } catch (e) {}

    // Sécurités de secours additionnelles (IDs, classes, liens)
    if (el.id && [
        'clicks-count', 'counter-value', 'card-parrainage', 'card-clicks-remaining',
        'logout-btn', 'btn-logout', 'btn-admin-direct-logout', 'btn-music-toggle',
        'audio-toggle-btn', 'btn-settings', 'nav-settings-btn',
        'nav-btn-documents', 'derogation-modal', 'btn-derogation-clicks',
        'btn-derogation-rift', 'btn-derogation-clean', 'btn-derogation-close',
        'btn-derogation-dismiss', 'derogation-title'
    ].includes(el.id)) {
        return true;
    }
    if (el.getAttribute && el.getAttribute('href') && el.getAttribute('href').includes('settings')) {
        return true;
    }
    if (el.classList && typeof el.classList.contains === 'function') {
        const protectedClasses = [
            'parrainage-card', 'parrainage-amount-wrap', 'clicks-card', 'stat-card-clicks',
            'btn-logout-session', 'btn-logout', 'btn-music-toggle', 'btn-settings-header',
            'nav-settings-item', 'nav-item-documents', 'derogation-box', 'derogation-stamp',
            'derogation-header', 'derogation-lore', 'derogation-options', 'derogation-btn',
            'derogation-btn-primary', 'derogation-btn-rift', 'derogation-btn-cancel'
        ];
        if (protectedClasses.some(c => el.classList.contains(c))) return true;
    }
    if (el.textContent && (
        el.textContent.trim().toLowerCase().includes('mes documents') ||
        el.textContent.trim().includes('DÉROGATION CLANDESTINE')
    )) {
        return true;
    }
    return false;
}

if (typeof window !== 'undefined') {
    window.isProtectedElement = isProtectedElement;
}

class BaseGlitchEffect {
    apply() {
        throw new Error('apply() must be implemented');
    }
}

class TextScrambleEffect extends BaseGlitchEffect {
    constructor() {
        super();
        this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    }

    randomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }

    generateCorruptedText(originalText) {
        const glitchMap = {
            'a': ['4', '@', 'ä'],
            'e': ['3', '€', 'ë'],
            'i': ['1', '!', '|'],
            'o': ['0', 'ø', 'ö'],
            'u': ['v', 'µ', 'ü'],
            's': ['5', '$', '§'],
            't': ['7', '+'],
            'l': ['1', '|'],
            'c': ['(', '<'],
            'r': ['Я', 'г'],
            'n': ['и', 'п']
        };
        const symbols = ['▓', '░', '!', '#', '?', 'X', '_', '§'];

        return originalText.split('').map((char) => {
            if (char === ' ') return ' ';
            const lower = char.toLowerCase();
            if (Math.random() < 0.38) {
                if (glitchMap[lower]) {
                    const choices = glitchMap[lower];
                    return choices[Math.floor(Math.random() * choices.length)];
                }
                return symbols[Math.floor(Math.random() * symbols.length)];
            }
            return char;
        }).join('');
    }

    scramble(element, originalText, immediate = false) {
        if (!element || isProtectedElement(element)) return;
        if (!immediate && element.dataset.isScrambling === 'true') return;

        element.dataset.originalText = originalText;
        element.classList.add('permanently-corrupted');
        element.dataset.isCorrupted = 'true';

        if (immediate) {
            element.textContent = this.generateCorruptedText(originalText);
            element.dataset.isScrambling = 'false';
            if (typeof window !== 'undefined' && window.GlitchDirector) {
                if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                    window.GlitchDirector.scheduleSaveGlitchState();
                } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                    window.GlitchDirector.saveGlitchState();
                }
            }
            return;
        }

        element.dataset.isScrambling = 'true';

        // Jouer le son de glitch textuel synchronisé
        if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.playTextGlitchSound === 'function') {
            window.GlitchAudio.playTextGlitchSound();
        }

        let iterations = 0;
        const interval = setInterval(() => {
            element.textContent = originalText
                .split('')
                .map((char, index) => {
                    if (index < iterations || char === ' ') return char;
                    return this.randomChar();
                })
                .join('');
            if (iterations >= originalText.length) {
                clearInterval(interval);
                // Melvin : Le bug RESTE permanent et ne disparaît JAMAIS
                const corruptedText = this.generateCorruptedText(originalText);
                element.textContent = corruptedText;
                element.classList.add('permanently-corrupted');
                element.dataset.isCorrupted = 'true';
                element.dataset.isScrambling = 'false';
                if (typeof window !== 'undefined' && window.GlitchDirector) {
                    if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                        window.GlitchDirector.scheduleSaveGlitchState();
                    } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                        window.GlitchDirector.saveGlitchState();
                    }
                }
            }
            iterations += 0.7;
        }, 30);
    }

    apply(phase = 1, intensity = 1.0, maxCap = null, immediate = false, targetElement = null) {
        // Plafonnement strict du nombre d'éléments corrompus selon palier court ou phase
        const corruptedCount = document.querySelectorAll('.permanently-corrupted').length;
        let maxAllowed = maxCap || 4;
        if (!maxCap) {
            if (phase === 2) maxAllowed = 8;
            else if (phase === 3) maxAllowed = 16;
            else if (phase >= 4) maxAllowed = 999;
        }

        if (corruptedCount >= maxAllowed) return;

        let target = targetElement;
        if (!target) {
            // Cible prioritairement les textes encore intègres NON protégés (incluant la bannière d'incident système)
            const rawUncorrupted = document.querySelectorAll(
                '.nav-section-title:not(.permanently-corrupted), ' +
                '.stat-label:not(.permanently-corrupted), ' +
                '.rendu-title:not(.permanently-corrupted), ' +
                '.ranking-name:not(.permanently-corrupted), ' +
                '.section-header h2:not(.permanently-corrupted), ' +
                '.nav-item:not(.active):not(.permanently-corrupted), ' +
                '.incident-text:not(.permanently-corrupted), ' +
                '.incident-tag:not(.permanently-corrupted), ' +
                '#incident-banner-text:not(.permanently-corrupted), ' +
                '#incident-banner-tag:not(.permanently-corrupted), ' +
                '[data-glitch]:not(.permanently-corrupted), ' +
                '.ranking-item .ranking-name:not(.permanently-corrupted)'
            );
            const uncorrupted = Array.from(rawUncorrupted).filter(el => !isProtectedElement(el));

            if (uncorrupted.length > 0) {
                target = uncorrupted[Math.floor(Math.random() * uncorrupted.length)];
            } else {
                const rawAll = document.querySelectorAll('.nav-section-title, .stat-label, .rendu-title, .ranking-name, .section-header h2, .nav-item, .incident-text, .incident-tag, #incident-banner-text, #incident-banner-tag');
                const allTargets = Array.from(rawAll).filter(el => !isProtectedElement(el));
                if (!allTargets.length) return;
                target = allTargets[Math.floor(Math.random() * allTargets.length)];
            }
        }

        if (!target || isProtectedElement(target)) return;
        const original = target.dataset.originalText || target.textContent.trim();
        if (!original) return;
        target.dataset.originalText = original;
        this.scramble(target, original, immediate);
    }
}

class ElementDisplaceEffect extends BaseGlitchEffect {
    apply(intensity = 1, phase = 1, maxShiftLimit = null, target = null) {
        let el = target;
        if (!el) {
            const rawElements = document.querySelectorAll(
                '.stat-card:not(.permanently-displaced), .system-incident-banner:not(.permanently-displaced), #system-incident-banner:not(.permanently-displaced), .content-section:not(.permanently-displaced), .calendar-widget:not(.permanently-displaced), .ranking-widget:not(.permanently-displaced), .nav-item:not(.permanently-displaced)'
            );
            const undisplaced = Array.from(rawElements).filter(item => !isProtectedElement(item));
            if (undisplaced.length > 0) {
                el = undisplaced[Math.floor(Math.random() * undisplaced.length)];
            } else {
                const rawAll = document.querySelectorAll('.stat-card, .system-incident-banner, #system-incident-banner, .content-section, .calendar-widget, .ranking-widget, .nav-item');
                const elements = Array.from(rawAll).filter(item => !isProtectedElement(item));
                if (!elements.length) return;
                el = elements[Math.floor(Math.random() * elements.length)];
            }
        }
        if (!el || isProtectedElement(el)) return;

        // Déplacement progressif plafonné selon le palier court ou la phase
        let maxShift = maxShiftLimit || 4;
        let maxRot = 2;
        if (!maxShiftLimit) {
            if (phase === 2) { maxShift = 8; maxRot = 4; }
            else if (phase === 3) { maxShift = 15; maxRot = 6; }
            else if (phase >= 4) { maxShift = 25; maxRot = 8; }
        }

        const currentX = parseFloat(el.dataset.shiftX || 0);
        const currentY = parseFloat(el.dataset.shiftY || 0);
        const currentRot = parseFloat(el.dataset.shiftRot || 0);

        const deltaX = (Math.random() - 0.5) * 4 * intensity;
        const deltaY = (Math.random() - 0.5) * 4 * intensity;
        const deltaRot = (Math.random() - 0.5) * 2 * intensity;

        const newX = Math.max(-maxShift, Math.min(maxShift, currentX + deltaX));
        const newY = Math.max(-maxShift, Math.min(maxShift, currentY + deltaY));
        const newRot = Math.max(-maxRot, Math.min(maxRot, currentRot + deltaRot));

        el.dataset.shiftX = newX.toFixed(1);
        el.dataset.shiftY = newY.toFixed(1);
        el.dataset.shiftRot = newRot.toFixed(1);

        el.style.transform = `translate(${newX.toFixed(1)}px, ${newY.toFixed(1)}px) rotate(${newRot.toFixed(1)}deg)`;
        el.style.transition = 'transform 0.4s ease';
        el.classList.add('permanently-displaced');
        if (typeof window !== 'undefined' && window.GlitchDirector) {
            if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                window.GlitchDirector.scheduleSaveGlitchState();
            } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                window.GlitchDirector.saveGlitchState();
            }
        }
    }
}

class ElementVanishingEffect extends BaseGlitchEffect {
    apply(phase = 1, immediate = false, target = null) {
        if (phase < 3) return; // Aucun élément ne disparaît en début de partie !
        let chosen = target;
        if (!chosen) {
            const rawCandidates = document.querySelectorAll(
                '.rendu-card, .schedule-block, .stat-card, .nav-item:not(.active)'
            );
            const candidates = Array.from(rawCandidates).filter(el => !isProtectedElement(el));
            const visible = candidates.filter(
                el => el.style.visibility !== 'hidden' && el.style.display !== 'none' && !el.dataset.vanished
            );
            if (visible.length > 2) {
                chosen = visible[Math.floor(Math.random() * visible.length)];
            }
        }
        if (!chosen || isProtectedElement(chosen)) return;
        chosen.dataset.vanished = 'true';
        if (immediate) {
            chosen.style.visibility = 'hidden';
            chosen.style.display = 'none';
            chosen.style.opacity = '0';
            if (typeof window !== 'undefined' && window.GlitchDirector) {
                if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                    window.GlitchDirector.scheduleSaveGlitchState();
                } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                    window.GlitchDirector.saveGlitchState();
                }
            }
            return;
        }
        chosen.style.transition = 'opacity 0.5s, transform 0.5s';
        chosen.style.opacity = '0';
        chosen.style.transform = 'translateY(15px) scale(0.95)';
        setTimeout(() => {
            chosen.style.visibility = 'hidden';
            chosen.style.display = 'none';
            if (typeof window !== 'undefined' && window.GlitchDirector) {
                if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                    window.GlitchDirector.scheduleSaveGlitchState();
                } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                    window.GlitchDirector.saveGlitchState();
                }
            }
        }, 500);
    }
}

class CanvasNoiseEffect extends BaseGlitchEffect {
    constructor() {
        super();
        this.canvas = null;
        this.ctx = null;
        this.animFrame = null;
        this.isRunning = false;
        this.lastFrameTime = 0;
        this.cachedImgData = null;
        this.cachedBuffer = null;
    }

    init() {
        if (this.canvas) return;
        if (typeof document === 'undefined') return;
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'glitch-canvas';
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100vw';
        this.canvas.style.height = '100vh';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '99990';
        document.body.appendChild(this.canvas);
        this.ctx = (this.canvas && typeof this.canvas.getContext === 'function') ? this.canvas.getContext('2d') : null;

        const resize = () => {
            if (!this.canvas) return;
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            this.cachedImgData = null;
            this.cachedBuffer = null;
        };
        window.addEventListener('resize', resize);
        resize();

        if (this.shouldRun()) {
            this.startLoop();
        }
    }

    shouldRun() {
        if (typeof document === 'undefined') return false;
        if (document.body.classList.contains('ending-active')) return false;
        return document.body.classList.contains('phase-3') || document.body.classList.contains('phase-4');
    }

    startLoop() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastFrameTime = 0;

        const renderNoise = (time) => {
            if (!this.isRunning || !this.ctx) return;

            // Neutralisation stricte de l'effet stroboscopique sur l'écran de fin (RGAA 10.12)
            if (!this.shouldRun()) {
                this.stopLoop();
                return;
            }

            // Limitation du rendu à 20 FPS (intervalle ~50ms) pour diviser la charge CPU/GPU par 4
            if (!this.lastFrameTime || time - this.lastFrameTime >= 50) {
                this.lastFrameTime = time;
                const w = this.canvas.width;
                const h = this.canvas.height;
                this.ctx.clearRect(0, 0, w, h);

                const isPhase4 = document.body.classList.contains('phase-4');
                const lines = isPhase4 ? 14 : 5;
                for (let i = 0; i < lines; i++) {
                    const y = Math.random() * h;
                    const lh = Math.random() * 5 + 2;
                    this.ctx.fillStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.random() * 0.18})`;
                    this.ctx.fillRect(0, y, w, lh);
                }

                if (isPhase4) {
                    if (!this.cachedImgData || this.cachedImgData.width !== w) {
                        this.cachedImgData = this.ctx.createImageData(w, 14);
                        this.cachedBuffer = new Uint32Array(this.cachedImgData.data.buffer);
                    }
                    const buffer = this.cachedBuffer;
                    for (let j = 0; j < buffer.length; j++) {
                        buffer[j] = Math.random() < 0.05 ? 0xffffffff : 0x00000000;
                    }
                    this.ctx.putImageData(this.cachedImgData, 0, Math.floor(Math.random() * h));
                }
            }

            if (typeof requestAnimationFrame !== 'undefined') {
                this.animFrame = requestAnimationFrame(renderNoise);
            }
        };

        if (typeof requestAnimationFrame !== 'undefined') {
            this.animFrame = requestAnimationFrame(renderNoise);
        }
    }

    stopLoop() {
        this.isRunning = false;
        if (this.animFrame && typeof cancelAnimationFrame !== 'undefined') {
            cancelAnimationFrame(this.animFrame);
            this.animFrame = null;
        }
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    apply() {
        this.init();
        if (this.shouldRun()) {
            this.startLoop();
        } else {
            this.stopLoop();
        }
    }
}

class SvgTearGlitchEffect extends BaseGlitchEffect {
    constructor() {
        super();
        this.svgInjected = false;
        this.turb1 = null;
        this.turb2 = null;
        this.isRippling = false;
    }

    injectSvgDefs() {
        if (typeof document === 'undefined') return;
        if (this.svgInjected || document.getElementById('decodex-svg-glitch-defs')) {
            this.svgInjected = true;
            this.turb1 = document.getElementById('svg-glitch-turb-1');
            this.turb2 = document.getElementById('svg-glitch-turb-2');
            return;
        }

        const svgNamespace = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNamespace, 'svg');
        svg.id = 'decodex-svg-glitch-defs';
        svg.setAttribute('aria-hidden', 'true');
        svg.style.cssText = 'position: absolute; width: 0; height: 0; pointer-events: none; overflow: hidden;';

        svg.innerHTML = `
            <defs>
                <filter id="svg-tear-filter" x="-20%" y="-20%" width="140%" height="140%">
                    <feTurbulence id="svg-glitch-turb-1" type="fractalNoise" baseFrequency="0.04 0.95" numOctaves="2" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <filter id="svg-tear-heavy" x="-30%" y="-30%" width="160%" height="160%">
                    <feTurbulence id="svg-glitch-turb-2" type="turbulence" baseFrequency="0.08 0.03" numOctaves="3" result="noise" />
                    <feDisplacementMap in="SourceGraphic" in2="noise" scale="36" xChannelSelector="R" yChannelSelector="B" />
                </filter>
            </defs>
        `;

        document.body.appendChild(svg);
        this.svgInjected = true;
        this.turb1 = document.getElementById('svg-glitch-turb-1');
        this.turb2 = document.getElementById('svg-glitch-turb-2');
    }

    rippleTurbulence(durationMs = 350) {
        this.injectSvgDefs();
        if (!this.turb1 || this.isRippling || typeof requestAnimationFrame === 'undefined') return;
        this.isRippling = true;
        const start = performance.now();
        let lastUpdate = 0;

        const animate = (time) => {
            const elapsed = time - start;
            if (elapsed > durationMs) {
                if (this.turb1) this.turb1.setAttribute('baseFrequency', '0.04 0.95');
                this.isRippling = false;
                return;
            }
            // Throttling du recalcul Skia CPU à ~16 FPS (toutes les 60ms) pour éviter les freeze d'interface
            if (time - lastUpdate >= 60) {
                lastUpdate = time;
                const freqY = (0.7 + Math.random() * 0.5).toFixed(2);
                const freqX = (0.02 + Math.random() * 0.08).toFixed(2);
                if (this.turb1) this.turb1.setAttribute('baseFrequency', `${freqX} ${freqY}`);
            }
            requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }

    apply(intensity = 1) {
        if (typeof document === 'undefined') return;
        if (document.body.classList.contains('ending-active')) return;

        this.injectSvgDefs();

        const rawCandidates = document.querySelectorAll(
            '.stat-card, .system-incident-banner, #system-incident-banner, .rendu-card, .ranking-widget, .calendar-widget, .nav-item, .section-header, .sidebar-logo'
        );
        const candidates = Array.from(rawCandidates).filter(el => !isProtectedElement(el));
        if (!candidates.length) return;

        const target = candidates[Math.floor(Math.random() * candidates.length)];
        if (!target || isProtectedElement(target)) return;

        const isHeavy = intensity > 1.4 || Math.random() < 0.25;
        const className = isHeavy ? 'svg-torn-heavy' : 'svg-torn';

        target.classList.add(className);
        this.rippleTurbulence(Math.min(600, 260 * intensity));

        // Jouer le son de glitch image/visuel en même temps
        if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.playImageGlitchSound === 'function') {
            window.GlitchAudio.playImageGlitchSound();
        }

        // Déchirure temporaire (70%) ou permanente (30%)
        const permanentGlitch = Math.random() < 0.30;
        if (!permanentGlitch) {
            setTimeout(() => {
                target.classList.remove(className);
            }, Math.min(1000, Math.floor(250 + Math.random() * 350 * intensity)));
        } else {
            if (typeof window !== 'undefined' && window.GlitchDirector) {
                if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                    window.GlitchDirector.scheduleSaveGlitchState();
                } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                    window.GlitchDirector.saveGlitchState();
                }
            }
        }
    }
}

class ImageGlitchEffect extends BaseGlitchEffect {
    apply(intensity = 1) {
        if (typeof document === 'undefined') return;
        if (document.body.classList.contains('ending-active')) return;

        const rawTargets = document.querySelectorAll(
            '.sidebar-logo-img, .sidebar-brand img, .brand-logo img, img, svg, .user-avatar, .watermark-img, .sidebar-logo'
        );
        const imageTargets = Array.from(rawTargets).filter(el => !isProtectedElement(el));
        if (!imageTargets.length) return;

        const target = imageTargets[Math.floor(Math.random() * imageTargets.length)];
        if (!target || isProtectedElement(target)) return;

        target.classList.add('image-glitching');

        // Jouer le son de glitch image/visuel synchronisé
        if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.playImageGlitchSound === 'function') {
            window.GlitchAudio.playImageGlitchSound();
        }

        const duration = Math.min(650, Math.floor(180 + Math.random() * 260 * intensity));
        setTimeout(() => {
            target.classList.remove('image-glitching');
        }, duration);
    }
}

class ColorInvertGlitchEffect extends BaseGlitchEffect {
    apply(intensity = 1, phaseLevel = 1, forcePermanent = false) {
        if (typeof document === 'undefined') return;
        if (document.body && document.body.classList.contains('ending-active')) return;

        const rawCandidates = document.querySelectorAll(
            '.stat-card, .system-incident-banner, .content-section, .calendar-widget, .ranking-widget, .nav-item:not(.active), .schedule-block, .rendu-card, .calendar-header, .section-header'
        );
        const candidates = Array.from(rawCandidates).filter(el => !isProtectedElement(el));
        if (!candidates.length) return;

        const target = candidates[Math.floor(Math.random() * candidates.length)];
        if (!target || isProtectedElement(target)) return;

        // Effet sonore d'inversion chromatique
        if (typeof window !== 'undefined' && window.GlitchAudio && typeof window.GlitchAudio.playColorInvertGlitchSound === 'function') {
            window.GlitchAudio.playColorInvertGlitchSound();
        }

        // Global micro-flash de couleur (1 chance sur 5 au palier élevé ou endgame)
        const isGlobalSpasm = phaseLevel >= 3 && Math.random() < 0.22;
        if (isGlobalSpasm) {
            const wrapper = document.querySelector('.main-wrapper') || document.querySelector('.dashboard-layout');
            if (wrapper && !isProtectedElement(wrapper)) {
                wrapper.classList.add('color-invert-flash');
                setTimeout(() => {
                    wrapper.classList.remove('color-invert-flash');
                }, 130);
            }
        }

        // Micro-spasme temporaire ou corruption permanente
        const permanentGlitch = forcePermanent || (Math.random() < (0.30 + phaseLevel * 0.08));

        target.classList.add('color-invert-glitch');

        if (permanentGlitch) {
            target.classList.add('permanently-inverted');
            if (typeof window !== 'undefined' && window.GlitchDirector) {
                if (typeof window.GlitchDirector.scheduleSaveGlitchState === 'function') {
                    window.GlitchDirector.scheduleSaveGlitchState();
                } else if (typeof window.GlitchDirector.saveGlitchState === 'function') {
                    window.GlitchDirector.saveGlitchState();
                }
            }
        }

        setTimeout(() => {
            target.classList.remove('color-invert-glitch');
        }, Math.min(800, Math.floor(250 + Math.random() * 300 * intensity)));
    }
}

class GlitchAudioSynthesizer {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.sfxVolume = 0.7;
        this.bgmAudio = null;
        this.bgmMuted = false;
        this.bgmPlaying = false;
        this.bgmVolume = 0.35;
        this.hasInteracted = false;
        this.victoryAudio = null;
        this.masterMuted = false;

        try {
            if (typeof localStorage !== 'undefined') {
                const masterSoundMuted = localStorage.getItem('decodex_sound_muted');
                const musicMuted = localStorage.getItem('decodex_music_muted');
                const audioMuted = localStorage.getItem('decodex_audio_muted');

                if (masterSoundMuted !== null) {
                    this.masterMuted = masterSoundMuted === 'true';
                    this.bgmMuted = this.masterMuted || (musicMuted === 'true');
                    this.muted = this.masterMuted || (audioMuted === 'true');
                } else {
                    this.bgmMuted = musicMuted === 'true';
                    this.muted = audioMuted === 'true';
                    this.masterMuted = this.bgmMuted && this.muted;
                }

                const storedMusicVol = parseFloat(localStorage.getItem('decodex_music_volume'));
                if (!isNaN(storedMusicVol) && storedMusicVol >= 0 && storedMusicVol <= 1) {
                    this.bgmVolume = storedMusicVol;
                }
                const storedSfxVol = parseFloat(localStorage.getItem('decodex_sfx_volume'));
                if (!isNaN(storedSfxVol) && storedSfxVol >= 0 && storedSfxVol <= 1) {
                    this.sfxVolume = storedSfxVol;
                }
            }
        } catch (e) {}

        this.initOnUserGesture();
        this.initBgm();
        this.initVictoryAudio();
    }

    isMuted() {
        return this.masterMuted || (this.bgmMuted && this.muted);
    }

    isAudioActive() {
        if (this.masterMuted || this.muted) return false;
        const ctx = this.ensureContext();
        return ctx && ctx.state === 'running';
    }

    setMusicVolume(vol) {
        const v = Math.max(0, Math.min(1, parseFloat(vol)));
        this.bgmVolume = v;
        if (this.bgmAudio) this.bgmAudio.volume = v;
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('decodex_music_volume', v.toString());
            }
        } catch (e) {}
    }

    setMusicEnabled(enabled) {
        this.bgmMuted = !enabled;
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('decodex_music_muted', this.bgmMuted ? 'true' : 'false');
            }
        } catch (e) {}
        if (this.bgmMuted) {
            this.pauseBgm();
        } else {
            this.masterMuted = false;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('decodex_sound_muted', 'false');
                }
            } catch (e) {}
            if (this.hasInteracted) {
                this.startBgm();
            }
        }
        if (this.bgmMuted && this.muted) {
            this.masterMuted = true;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('decodex_sound_muted', 'true');
                }
            } catch (e) {}
        }
        this.updateBgmUi();
        this.syncSettingsUi();
    }

    setSfxVolume(vol) {
        const v = Math.max(0, Math.min(1, parseFloat(vol)));
        this.sfxVolume = v;
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('decodex_sfx_volume', v.toString());
            }
        } catch (e) {}
    }

    setSfxEnabled(enabled) {
        this.muted = !enabled;
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('decodex_audio_muted', this.muted ? 'true' : 'false');
            }
        } catch (e) {}
        if (enabled) {
            this.masterMuted = false;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('decodex_sound_muted', 'false');
                }
            } catch (e) {}
            if (this.ctx && this.ctx.state === 'suspended' && !this.masterMuted) {
                this.ctx.resume().catch(() => {});
            }
        } else if (this.bgmMuted) {
            this.masterMuted = true;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('decodex_sound_muted', 'true');
                }
            } catch (e) {}
        }
        this.updateBgmUi();
        this.syncSettingsUi();
    }

    getAudioSettings() {
        return {
            masterMuted: this.masterMuted,
            musicEnabled: !this.bgmMuted && !this.masterMuted,
            musicVolume: this.bgmVolume,
            sfxEnabled: !this.muted && !this.masterMuted,
            sfxVolume: this.sfxVolume
        };
    }

    playDimensionalTearSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.6);
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);
            gain.gain.setValueAtTime(0.15 * scale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.7);
            this.playStaticBurst(0.25, 0.12 * scale);
        } catch (e) {}
    }

    initBgm() {
        if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

        const candidates = [
            'music/white_noise_loop.mp3',
            'music/White Noise Loop.mp3',
            'music/White%20Noise%20Loop.mp3',
            '/decliqueur/music/white_noise_loop.mp3',
            '/decliqueur/music/White Noise Loop.mp3',
            '/decliqueur/assets/music/white_noise_loop.mp3',
            '/decliqueur/assets/music/White Noise Loop.mp3',
            'decliqueur/music/white_noise_loop.mp3',
            'decliqueur/music/White Noise Loop.mp3',
            '../music/white_noise_loop.mp3'
        ];

        let index = 0;
        const tryNext = () => {
            if (index >= candidates.length) return;
            const src = candidates[index++];
            const audio = new Audio();
            audio.loop = true;
            audio.volume = this.bgmVolume;
            audio.preload = 'auto';

            const onCanPlay = () => {
                this.bgmAudio = audio;
                cleanup();
                this.updateBgmUi();
                if (this.hasInteracted && !this.bgmMuted && !this.bgmPlaying) {
                    this.startBgm();
                }
            };

            const onError = () => {
                cleanup();
                tryNext();
            };

            const cleanup = () => {
                audio.removeEventListener('canplay', onCanPlay);
                audio.removeEventListener('canplaythrough', onCanPlay);
                audio.removeEventListener('error', onError);
            };

            audio.addEventListener('canplay', onCanPlay, { once: true });
            audio.addEventListener('canplaythrough', onCanPlay, { once: true });
            audio.addEventListener('error', onError, { once: true });
            audio.src = src;
        };

        tryNext();
    }

    initVictoryAudio() {
        if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

        const candidates = [
            'music/triumph_fanfare.mp3',
            'music/Triumph Fanfare.mp3',
            'music/Triumph%20Fanfare.mp3',
            '/decliqueur/music/triumph_fanfare.mp3',
            '/decliqueur/music/Triumph Fanfare.mp3',
            '/decliqueur/assets/music/triumph_fanfare.mp3',
            '/decliqueur/assets/music/Triumph Fanfare.mp3',
            'decliqueur/music/triumph_fanfare.mp3',
            'decliqueur/music/Triumph Fanfare.mp3',
            '../music/triumph_fanfare.mp3'
        ];

        let index = 0;
        const tryNext = () => {
            if (index >= candidates.length) return;
            const src = candidates[index++];
            const audio = new Audio();
            audio.loop = false;
            audio.volume = Math.max(0.2, this.bgmVolume || 0.4);
            audio.preload = 'auto';

            const onCanPlay = () => {
                this.victoryAudio = audio;
                cleanup();
            };

            const onError = () => {
                cleanup();
                tryNext();
            };

            const cleanup = () => {
                audio.removeEventListener('canplay', onCanPlay);
                audio.removeEventListener('canplaythrough', onCanPlay);
                audio.removeEventListener('error', onError);
            };

            audio.addEventListener('canplay', onCanPlay, { once: true });
            audio.addEventListener('canplaythrough', onCanPlay, { once: true });
            audio.addEventListener('error', onError, { once: true });
            audio.src = src;
        };

        tryNext();
    }

    playVictoryMusic() {
        // Stopper la boucle cyberpunk
        this.pauseBgm();

        // Si le son est coupé (général, musique ou bruitages), aucun son ne doit retentir
        if (this.masterMuted || this.bgmMuted || this.muted) return;

        const vol = Math.max(0.2, this.bgmVolume || 0.4);
        if (this.victoryAudio) {
            try {
                this.victoryAudio.currentTime = 0;
                this.victoryAudio.volume = vol;
                const p = this.victoryAudio.play();
                if (p !== undefined) p.catch(() => {});
            } catch (e) {}
        } else {
            try {
                const aud = new Audio('music/triumph_fanfare.mp3');
                aud.volume = vol;
                aud.play().catch(() => {});
            } catch (e) {}
        }
    }

    stopVictoryMusic() {
        if (this.victoryAudio) {
            try {
                this.victoryAudio.pause();
                this.victoryAudio.currentTime = 0;
            } catch (e) {}
        }
    }

    resetBgm() {
        this.stopVictoryMusic();
        if (this.bgmAudio && !this.bgmMuted && !this.masterMuted) {
            this.bgmAudio.volume = this.bgmVolume;
            this.startBgm();
        }
    }

    initOnUserGesture() {
        if (typeof document === 'undefined') return;
        const unlock = () => {
            this.hasInteracted = true;
            this.ensureContext();
            if (!this.bgmMuted && !this.bgmPlaying && !this.masterMuted) {
                this.startBgm();
            }
            ['click', 'keydown', 'touchstart', 'pointerdown'].forEach((ev) => {
                document.removeEventListener(ev, unlock);
            });
        };
        ['click', 'keydown', 'touchstart', 'pointerdown'].forEach((ev) => {
            document.addEventListener(ev, unlock, { once: true, passive: true });
        });
    }

    startBgm() {
        if (!this.bgmAudio || this.bgmMuted || this.masterMuted) return;
        const playPromise = this.bgmAudio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                this.bgmPlaying = true;
                this.updateBgmUi();
            }).catch(() => {
                // Autoplay bloqué jusqu'au prochain clic utilisateur
            });
        }
    }

    pauseBgm() {
        if (!this.bgmAudio) return;
        this.bgmAudio.pause();
        this.bgmPlaying = false;
        this.updateBgmUi();
    }

    // =========================================================================
    // CONTRÔLE GLOBAL DU SON DU JEU (RÈGLE MELVIN : COUPER TOUS LES SONS)
    // =========================================================================
    toggleSound() {
        // Si le son est actif (musique ou effets), on coupe TOUS les sons du jeu
        const isCurrentlyActive = !this.masterMuted && (!this.bgmMuted || !this.muted);
        if (isCurrentlyActive) {
            this.masterMuted = true;
            this.bgmMuted = true;
            this.muted = true;
            this.pauseBgm();
            this.stopVictoryMusic();
            if (this.ctx && this.ctx.state === 'running') {
                this.ctx.suspend().catch(() => {});
            }
        } else {
            // Réactivation complète de tous les sons
            this.masterMuted = false;
            this.bgmMuted = false;
            this.muted = false;
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            if (this.hasInteracted) {
                this.startBgm();
            }
        }

        try {
            if (typeof localStorage !== 'undefined') {
                const val = this.masterMuted ? 'true' : 'false';
                localStorage.setItem('decodex_sound_muted', val);
                localStorage.setItem('decodex_music_muted', val);
                localStorage.setItem('decodex_audio_muted', val);
            }
        } catch (e) {}

        this.updateBgmUi();
        this.syncSettingsUi();
        return !this.masterMuted;
    }

    // Alias rétro-compatible : toggleMusic contrôle désormais le son général du jeu
    toggleMusic() {
        return this.toggleSound();
    }

    toggleMute() {
        return this.toggleSound();
    }

    duckBgm(tempVolume = 0.08, durationMs = 1200) {
        if (!this.bgmAudio || this.bgmMuted || this.masterMuted) return;
        const originalVol = this.bgmVolume;
        this.bgmAudio.volume = tempVolume;
        setTimeout(() => {
            if (this.bgmAudio && !this.bgmMuted && !this.masterMuted) {
                this.bgmAudio.volume = originalVol;
            }
        }, durationMs);
    }

    updateBgmUi() {
        if (typeof document === 'undefined') return;
        const btns = document.querySelectorAll('#btn-music-toggle, .btn-music-toggle');
        const soundMuted = this.masterMuted || (this.bgmMuted && this.muted);
        btns.forEach((btn) => {
            if (soundMuted) {
                btn.innerHTML = '🔇';
                btn.setAttribute('title', 'Activer le son du jeu (Touche M)');
                btn.setAttribute('aria-label', 'Activer le son du jeu (Touche M)');
                btn.classList.add('music-muted', 'sound-muted');
            } else {
                btn.innerHTML = '🔊';
                btn.setAttribute('title', 'Couper le son du jeu (Touche M)');
                btn.setAttribute('aria-label', 'Couper le son du jeu (Touche M)');
                btn.classList.remove('music-muted', 'sound-muted');
            }
        });
    }

    ensureContext() {
        if (typeof window === 'undefined') return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended' && !this.masterMuted && !this.muted) {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    isAudioActive() {
        if (this.masterMuted || this.muted) return false;
        const ctx = this.ensureContext();
        return ctx && ctx.state === 'running';
    }

    // 1. Clic digital mécanique et snappy (avec limitation de cadence audio pour éviter l'empilement d'oscillateurs)
    playClick() {
        if (!this.isAudioActive()) return;
        const nowPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (this._lastClickSoundTime && (nowPerf - this._lastClickSoundTime < 40)) {
            return;
        }
        this._lastClickSoundTime = nowPerf;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            const baseFreq = 480 + (Math.random() - 0.5) * 80;
            osc.frequency.setValueAtTime(baseFreq, now);
            osc.frequency.exponentialRampToValueAtTime(70, now + 0.035);

            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.038);
        } catch (e) {}
    }

    // 2. Grésillement de friture statique type radio/télé cathodique
    playStaticBurst(duration = 0.16, volume = 0.09) {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const bufferSize = Math.floor(this.ctx.sampleRate * duration);
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - (i / bufferSize) * 0.4);
            }

            const noiseSource = this.ctx.createBufferSource();
            noiseSource.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1800 + Math.random() * 800, now);
            filter.Q.setValueAtTime(1.8, now);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            noiseSource.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noiseSource.start(now);
            noiseSource.stop(now + duration);
        } catch (e) {}
    }

    // 3. Bleeps & chirps d'erreur numérique aléatoires
    playGlitchTone(duration = 0.08) {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = Math.random() < 0.5 ? 'square' : 'sawtooth';
            const freqs = [330, 440, 587, 659, 880, 1174, 1320];
            const chosenFreq = freqs[Math.floor(Math.random() * freqs.length)];
            osc.frequency.setValueAtTime(chosenFreq, now);
            osc.frequency.setValueAtTime(chosenFreq * 1.5, now + duration * 0.4);

            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + duration);
        } catch (e) {}
    }

    // 4. L'impact inaugural du 1er clic : Explosion sonore mémorable
    playFirstClickBurst() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;

            // Couche A : Sub-bass drop lourd (effondrement système)
            const subOsc = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            subOsc.type = 'sine';
            subOsc.frequency.setValueAtTime(180, now);
            subOsc.frequency.exponentialRampToValueAtTime(32, now + 0.45);

            subGain.gain.setValueAtTime(0.25, now);
            subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

            subOsc.connect(subGain);
            subGain.connect(this.ctx.destination);
            subOsc.start(now);
            subOsc.stop(now + 0.48);

            // Couche B : Tearing / Friture électrique
            this.playStaticBurst(0.32, 0.16);

            // Couche C : Bip de défaillance descendante en cascade
            [0.06, 0.14, 0.22].forEach((offset, idx) => {
                const chirpOsc = this.ctx.createOscillator();
                const chirpGain = this.ctx.createGain();
                chirpOsc.type = 'sawtooth';
                const f = [880, 520, 260][idx];
                chirpOsc.frequency.setValueAtTime(f, now + offset);
                chirpGain.gain.setValueAtTime(0.08, now + offset);
                chirpGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);

                chirpOsc.connect(chirpGain);
                chirpGain.connect(this.ctx.destination);
                chirpOsc.start(now + offset);
                chirpOsc.stop(now + offset + 0.08);
            });
        } catch (e) {}
    }

    // 5. Signal d'alerte / Buzzer strident lors d'un malus
    playMalusSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc1.type = 'sawtooth';
            osc2.type = 'square';
            osc1.frequency.setValueAtTime(140, now);
            osc2.frequency.setValueAtTime(147, now);

            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.ctx.destination);

            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.3);
            osc2.stop(now + 0.3);
        } catch (e) {}
    }

    // 6. Drone de transition de phase
    playPhaseShiftSound(phase) {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            const base = 120 - Math.min(phase * 15, 60);
            osc.frequency.setValueAtTime(base, now);
            osc.frequency.linearRampToValueAtTime(base * 1.5, now + 0.3);
            osc.frequency.linearRampToValueAtTime(base * 0.7, now + 0.6);

            gain.gain.setValueAtTime(0.01, now);
            gain.gain.linearRampToValueAtTime(0.11, now + 0.2);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.68);
            this.playStaticBurst(0.24, 0.09);
        } catch (e) {}
    }

    // 7. Son de glitch textuel : micro-rafale de cliquetis numériques de caractères corrompus
    playTextGlitchSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            if (this.lastTextGlitchTime && now - this.lastTextGlitchTime < 0.10) return;
            this.lastTextGlitchTime = now;

            const freqs = [1050, 840, 1420, 680];
            const burstCount = 3;

            for (let i = 0; i < burstCount; i++) {
                const startTime = now + (i * 0.022);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = i % 2 === 0 ? 'square' : 'sawtooth';
                const f = freqs[Math.floor(Math.random() * freqs.length)] * (1 + (Math.random() - 0.5) * 0.3);
                osc.frequency.setValueAtTime(f, startTime);
                osc.frequency.exponentialRampToValueAtTime(f * 0.6, startTime + 0.02);

                gain.gain.setValueAtTime(0.065, startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.02);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(startTime);
                osc.stop(startTime + 0.025);
            }
        } catch (e) {}
    }

    // 8. Son de glitch image : déchirure CRT, déphasage RGB et zap électrostatique
    playImageGlitchSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            if (this.lastImageGlitchTime && now - this.lastImageGlitchTime < 0.12) return;
            this.lastImageGlitchTime = now;

            const duration = 0.09;
            const bufferSize = Math.floor(this.ctx.sampleRate * duration);
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(2600, now);
            filter.frequency.exponentialRampToValueAtTime(600, now + duration);
            filter.Q.setValueAtTime(3.2, now);

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.12, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);

            noise.start(now);
            noise.stop(now + duration);

            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(750, now);
            osc.frequency.exponentialRampToValueAtTime(120, now + 0.07);

            oscGain.gain.setValueAtTime(0.07, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.075);
        } catch (e) {}
    }

    // 9. Son d'Ouverture de Faille Temporaire (Brèche sombre et rouge)
    playRiftOpenSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const sub = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            sub.type = 'sawtooth';
            sub.frequency.setValueAtTime(110, now);
            sub.frequency.exponentialRampToValueAtTime(38, now + 0.6);

            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);
            subGain.gain.setValueAtTime(0.22 * scale, now);
            subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

            sub.connect(subGain);
            subGain.connect(this.ctx.destination);
            sub.start(now);
            sub.stop(now + 0.68);

            this.playStaticBurst(0.35, 0.14 * scale);

            // Bip d'alarme de brèche
            const alarmOsc = this.ctx.createOscillator();
            const alarmGain = this.ctx.createGain();
            alarmOsc.type = 'square';
            alarmOsc.frequency.setValueAtTime(880, now + 0.05);
            alarmOsc.frequency.setValueAtTime(660, now + 0.18);
            alarmOsc.frequency.setValueAtTime(440, now + 0.32);
            alarmGain.gain.setValueAtTime(0.08 * scale, now + 0.05);
            alarmGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

            alarmOsc.connect(alarmGain);
            alarmGain.connect(this.ctx.destination);
            alarmOsc.start(now + 0.05);
            alarmOsc.stop(now + 0.48);
        } catch (e) {}
    }

    // 10. Son de Phénomène Audiovisuel à Mi-Parcours (500 000 clics)
    playMidwaySound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);

            // Grand impact sub-bass de scission
            const sub = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            sub.type = 'sine';
            sub.frequency.setValueAtTime(160, now);
            sub.frequency.exponentialRampToValueAtTime(26, now + 1.1);
            subGain.gain.setValueAtTime(0.35 * scale, now);
            subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

            sub.connect(subGain);
            subGain.connect(this.ctx.destination);
            sub.start(now);
            sub.stop(now + 1.2);

            // Accord dissonant ascendant / descendant
            [220, 293, 370, 440].forEach((f, idx) => {
                const chordOsc = this.ctx.createOscillator();
                const chordGain = this.ctx.createGain();
                chordOsc.type = 'sawtooth';
                chordOsc.frequency.setValueAtTime(f, now + idx * 0.08);
                chordOsc.frequency.linearRampToValueAtTime(f * 1.5, now + 0.6);
                chordGain.gain.setValueAtTime(0.06 * scale, now + idx * 0.08);
                chordGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

                chordOsc.connect(chordGain);
                chordGain.connect(this.ctx.destination);
                chordOsc.start(now + idx * 0.08);
                chordOsc.stop(now + 0.95);
            });

            this.playStaticBurst(0.5, 0.16 * scale);
        } catch (e) {}
    }

    // 11. Son d'Interception de Dérogation Clandestine (Télex crypté)
    playClandestineSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);
            const notes = [960, 1200, 1440, 1800, 1080];
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.04);
                gain.gain.setValueAtTime(0.08 * scale, now + idx * 0.04);
                gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.035);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now + idx * 0.04);
                osc.stop(now + idx * 0.04 + 0.04);
            });
        } catch (e) {}
    }

    // 12. Alarme Catastrophique Ultime (Avant le dernier clic // 1 clic restant)
    playCatastrophicAlarm() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);

            // Sub-bass lourd et menaçant d'effondrement
            const sub = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            sub.type = 'sawtooth';
            sub.frequency.setValueAtTime(85, now);
            sub.frequency.exponentialRampToValueAtTime(28, now + 1.2);
            subGain.gain.setValueAtTime(0.32 * scale, now);
            subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
            sub.connect(subGain);
            subGain.connect(this.ctx.destination);
            sub.start(now);
            sub.stop(now + 1.3);

            // Double sirène d'alerte nucléaire / défaillance critique (deux tons alternés)
            const freqs = [880, 580, 880, 580, 440];
            freqs.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                const startTime = now + idx * 0.16;
                osc.frequency.setValueAtTime(freq, startTime);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.85, startTime + 0.15);

                gain.gain.setValueAtTime(0.13 * scale, startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(startTime);
                osc.stop(startTime + 0.16);
            });

            this.playStaticBurst(0.6, 0.22 * scale);
        } catch (e) {}
    }

    playColorInvertGlitchSound() {
        if (this.masterMuted || this.muted) return;
        try {
            if (!this.isAudioActive()) return;
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
            gain.gain.setValueAtTime(0.08 * scale, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        } catch (e) {}
    }

    // 14. Rire Machiavélique de Satan & Tremblement Sismique des Enfers (Palier 666 666 - Règle Melvin)
    playSatanLaughSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);

            // Baisse temporaire du volume musical pour faire résonner la voix infernale
            if (typeof this.duckBgm === 'function') {
                this.duckBgm(0.02, 5500);
            }

            // 0. Impact viscéral & déchirement de chair/os (Attaque gore initiale)
            const crunchOsc = this.ctx.createOscillator();
            const crunchGain = this.ctx.createGain();
            crunchOsc.type = 'sawtooth';
            crunchOsc.frequency.setValueAtTime(320, now);
            crunchOsc.frequency.exponentialRampToValueAtTime(32, now + 0.22);
            crunchGain.gain.setValueAtTime(0.35 * scale, now);
            crunchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            const crunchFilter = this.ctx.createBiquadFilter();
            crunchFilter.type = 'bandpass';
            crunchFilter.frequency.setValueAtTime(450, now);
            crunchFilter.frequency.exponentialRampToValueAtTime(80, now + 0.22);
            crunchFilter.Q.setValueAtTime(3.0, now);
            crunchOsc.connect(crunchFilter);
            crunchFilter.connect(crunchGain);
            crunchGain.connect(this.ctx.destination);
            crunchOsc.start(now);
            crunchOsc.stop(now + 0.26);

            // A. Séisme tellurique infernal (Sub-bass volcanique profond)
            const quakeSub = this.ctx.createOscillator();
            const quakeGain = this.ctx.createGain();
            quakeSub.type = 'sawtooth';
            quakeSub.frequency.setValueAtTime(55, now);
            quakeSub.frequency.exponentialRampToValueAtTime(24, now + 2.8);
            quakeGain.gain.setValueAtTime(0.38 * scale, now);
            quakeGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

            const quakeFilter = this.ctx.createBiquadFilter();
            quakeFilter.type = 'lowpass';
            quakeFilter.frequency.setValueAtTime(140, now);
            quakeFilter.frequency.exponentialRampToValueAtTime(55, now + 2.8);

            quakeSub.connect(quakeFilter);
            quakeFilter.connect(quakeGain);
            quakeGain.connect(this.ctx.destination);
            quakeSub.start(now);
            quakeSub.stop(now + 3.3);

            // B. Rire machiavélique guttural de Satan : "MOUAHAHAHAHA ! HA ! HA !"
            const laughBursts = [
                { time: 0.12, dur: 0.42, startF: 175, endF: 110, vol: 0.28 },
                { time: 0.60, dur: 0.35, startF: 215, endF: 125, vol: 0.32 },
                { time: 0.98, dur: 0.32, startF: 195, endF: 115, vol: 0.30 },
                { time: 1.32, dur: 0.30, startF: 175, endF: 105, vol: 0.28 },
                { time: 1.64, dur: 0.28, startF: 155, endF: 95,  vol: 0.26 },
                { time: 1.94, dur: 0.45, startF: 140, endF: 75,  vol: 0.25 },
                { time: 2.42, dur: 0.85, startF: 95,  endF: 38,  vol: 0.22 }
            ];

            laughBursts.forEach(burst => {
                const bTime = now + burst.time;
                const voiceOsc = this.ctx.createOscillator();
                voiceOsc.type = 'sawtooth';
                voiceOsc.frequency.setValueAtTime(burst.startF, bTime);
                voiceOsc.frequency.exponentialRampToValueAtTime(burst.endF, bTime + burst.dur);

                const subVoiceOsc = this.ctx.createOscillator();
                subVoiceOsc.type = 'triangle';
                subVoiceOsc.frequency.setValueAtTime(burst.startF * 0.5, bTime);
                subVoiceOsc.frequency.exponentialRampToValueAtTime(burst.endF * 0.5, bTime + burst.dur);

                const vocalFilter = this.ctx.createBiquadFilter();
                vocalFilter.type = 'bandpass';
                vocalFilter.frequency.setValueAtTime(burst.startF * 2.2, bTime);
                vocalFilter.frequency.exponentialRampToValueAtTime(burst.endF * 1.8, bTime + burst.dur);
                vocalFilter.Q.setValueAtTime(4.5, bTime);

                const burstGain = this.ctx.createGain();
                burstGain.gain.setValueAtTime(0.001, bTime);
                burstGain.gain.linearRampToValueAtTime(burst.vol * scale, bTime + 0.04);
                burstGain.gain.exponentialRampToValueAtTime(0.001, bTime + burst.dur);

                voiceOsc.connect(vocalFilter);
                subVoiceOsc.connect(vocalFilter);
                vocalFilter.connect(burstGain);
                burstGain.connect(this.ctx.destination);

                voiceOsc.start(bTime);
                voiceOsc.stop(bTime + burst.dur + 0.05);
                subVoiceOsc.start(bTime);
                subVoiceOsc.stop(bTime + burst.dur + 0.05);
            });

            // C. Crépitement de braises et flammes infernales
            const bufferSize = Math.floor(this.ctx.sampleRate * 1.8);
            const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = noiseBuffer;

            const noiseFilter = this.ctx.createBiquadFilter();
            noiseFilter.type = 'bandpass';
            noiseFilter.frequency.setValueAtTime(850, now);
            noiseFilter.frequency.linearRampToValueAtTime(400, now + 1.8);
            noiseFilter.Q.setValueAtTime(2.2, now);

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.07 * scale, now + 0.1);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            noise.start(now + 0.1);
            noise.stop(now + 2.0);

        } catch (e) {
            console.warn('Erreur audio Satan:', e);
        }
    }

    // 15. Impact de Frappe contre Satan (Règle Melvin)
    playSatanHitSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);

            // Punch sub-bass d'impact
            const punchOsc = this.ctx.createOscillator();
            const punchGain = this.ctx.createGain();
            punchOsc.type = 'sawtooth';
            punchOsc.frequency.setValueAtTime(220, now);
            punchOsc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
            punchGain.gain.setValueAtTime(0.32 * scale, now);
            punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

            const punchFilter = this.ctx.createBiquadFilter();
            punchFilter.type = 'lowpass';
            punchFilter.frequency.setValueAtTime(450, now);
            punchFilter.frequency.exponentialRampToValueAtTime(90, now + 0.16);

            punchOsc.connect(punchFilter);
            punchFilter.connect(punchGain);
            punchGain.connect(this.ctx.destination);
            punchOsc.start(now);
            punchOsc.stop(now + 0.2);

            // Bruit de craquement d'os
            const crackSize = Math.floor(this.ctx.sampleRate * 0.12);
            const crackBuf = this.ctx.createBuffer(1, crackSize, this.ctx.sampleRate);
            const data = crackBuf.getChannelData(0);
            for (let i = 0; i < crackSize; i++) data[i] = Math.random() * 2 - 1;
            const crackSrc = this.ctx.createBufferSource();
            crackSrc.buffer = crackBuf;
            const crackGain = this.ctx.createGain();
            crackGain.gain.setValueAtTime(0.18 * scale, now);
            crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            crackSrc.connect(crackGain);
            crackGain.connect(this.ctx.destination);
            crackSrc.start(now);
        } catch (e) {}
    }

    // 16. Explosion Cataclysmique de Satan (Règle Melvin)
    playSatanExplosionSound() {
        if (!this.isAudioActive()) return;
        try {
            const now = this.ctx.currentTime;
            const scale = (this.sfxVolume !== undefined ? this.sfxVolume : 0.7);

            if (typeof this.duckBgm === 'function') {
                this.duckBgm(0.01, 3500);
            }

            // A. Détonation sub-harmonique cataclysmique
            const blastOsc = this.ctx.createOscillator();
            const blastGain = this.ctx.createGain();
            blastOsc.type = 'sawtooth';
            blastOsc.frequency.setValueAtTime(110, now);
            blastOsc.frequency.exponentialRampToValueAtTime(22, now + 1.2);
            blastGain.gain.setValueAtTime(0.55 * scale, now);
            blastGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

            const blastFilter = this.ctx.createBiquadFilter();
            blastFilter.type = 'lowpass';
            blastFilter.frequency.setValueAtTime(320, now);
            blastFilter.frequency.exponentialRampToValueAtTime(45, now + 1.2);

            blastOsc.connect(blastFilter);
            blastFilter.connect(blastGain);
            blastGain.connect(this.ctx.destination);
            blastOsc.start(now);
            blastOsc.stop(now + 1.45);

            // B. Souffle de feu et plasma explosif (Bruit blanc filtré résonnant)
            const blastBufSize = Math.floor(this.ctx.sampleRate * 1.3);
            const blastNoiseBuf = this.ctx.createBuffer(1, blastBufSize, this.ctx.sampleRate);
            const nData = blastNoiseBuf.getChannelData(0);
            for (let i = 0; i < blastBufSize; i++) nData[i] = Math.random() * 2 - 1;
            const noiseSrc = this.ctx.createBufferSource();
            noiseSrc.buffer = blastNoiseBuf;

            const noiseFilter = this.ctx.createBiquadFilter();
            noiseFilter.type = 'bandpass';
            noiseFilter.frequency.setValueAtTime(1200, now);
            noiseFilter.frequency.exponentialRampToValueAtTime(80, now + 1.2);
            noiseFilter.Q.setValueAtTime(2.5, now);

            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.35 * scale, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

            noiseSrc.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            noiseSrc.start(now);
            noiseSrc.stop(now + 1.35);
        } catch (e) {}
    }
}

const glitchAudioInstance = new GlitchAudioSynthesizer();
if (typeof window !== 'undefined') {
    window.GlitchAudio = glitchAudioInstance;
}

class GlitchDirector {
    constructor() {
        this.effects = {
            scramble: new TextScrambleEffect(),
            displace: new ElementDisplaceEffect(),
            vanishing: new ElementVanishingEffect(),
            noise: new CanvasNoiseEffect(),
            svgTear: new SvgTearGlitchEffect(),
            imageGlitch: new ImageGlitchEffect(),
            colorInvert: new ColorInvertGlitchEffect(),
        };
        this.phase = 0;
        this.loopTimer = null;
        this.clicksSinceLastGlitch = 0;
        this.nextGlitchThreshold = 150 + Math.floor(Math.random() * 80);
        this.lastCrossedThreshold = 999999;
    }

    getEffectivePhase() {
        for (let i = 4; i >= 0; i--) {
            if (document.body.classList.contains('phase-' + i)) return i;
        }
        return this.phase;
    }

    setPhase(phase) {
        this.phase = phase;
        if (this.effects && this.effects.noise) {
            this.effects.noise.apply();
        }
    }

    isGameActive() {
        if (document.body.classList.contains('game-started')) return true;
        if (window.GameState && window.GameState.state && window.GameState.state.firstClickDone) return true;
        return false;
    }

    firstClickCorrupt() {
        // Au tout premier clic : un bug visuel inaugural significatif
        // 1. Scramble de 1 ou 2 éléments visibles pour marquer le coup (non protégés)
        const primeTargets = Array.from(document.querySelectorAll(
            '.rendu-title:not(.permanently-corrupted), .stat-label:not(.permanently-corrupted)'
        )).filter(el => !isProtectedElement(el));

        const count = Math.min(primeTargets.length, 2);
        for (let i = 0; i < count; i++) {
            const el = primeTargets[i];
            if (isProtectedElement(el)) continue;
            const original = el.dataset.originalText || el.textContent.trim();
            if (original) {
                el.dataset.originalText = original;
                this.effects.scramble.scramble(el, original);
            }
        }
        // 2. Décale 1 bloc de manière permanente (non protégé)
        this.effects.displace.apply(1.0, 1, 4);
        // 3. Glitch visuel d'image avec son immédiat (non protégé)
        this.effects.imageGlitch.apply(1.2);
        // Sauvegarde immédiate de l'état des glitchs inauguraux
        this.saveGlitchState();
    }

    onUserClick(step = 1) {
        if (typeof document === 'undefined') return;
        if (document.body.classList.contains('ending-active')) return;
        if (!this.isGameActive()) return;

        // Récupérer le compteur restant actuel et le cumul de clics
        let currentCounter = 999999;
        let totalClicks = 0;
        if (window.GameState && window.GameState.state) {
            if (typeof window.GameState.state.counter === 'number') {
                currentCounter = window.GameState.state.counter;
            }
            if (typeof window.GameState.state.totalClicks === 'number') {
                totalClicks = window.GameState.state.totalClicks;
            }
        } else {
            const raw = localStorage.getItem('decodex_remaining_clicks');
            if (raw) currentCounter = parseInt(raw, 10);
            const rawClicks = localStorage.getItem('decodex_total_clicks');
            if (rawClicks) totalClicks = parseInt(rawClicks, 10);
        }

        if (!totalClicks && typeof currentCounter === 'number') {
            totalClicks = Math.max(0, 999999 - currentCounter);
        }

        // --- RÈGLE SOUVERAINE MELVIN : ---
        // 1. Le premier clic crée bien un premier bug (firstClickCorrupt).
        // 2. Après, les 1000 prochains clics ne font STRICTEMENT RIEN (calme plat absolu).
        //    (Total de clics <= 1000 et compteur > 1000)
        if (totalClicks <= 1000 && currentCounter > 1000) {
            return;
        }

        // --- 3. PALIERS DE FIN DE JEU (COUNTDOWN CRITIQUE SUR currentCounter < 50 000) ---
        // RÈGLE SOUVERAINE MELVIN :
        // Paliers spécifiés : < 50000, < 10000, < 1000, < 500, < 100, < 50, < 10, < 5,
        // puis à CHAQUE CLIC jusqu'à ce qu'il ne reste qu'un clic (counter === 1).
        const isEndgameActive = currentCounter < 50000 && currentCounter > 0;
        if (isEndgameActive) {
            let endgameTierClass = 'endgame-tier-50k';
            let interval = 8;
            let intensity = 2.0;
            let maxScramble = 55;
            let maxShift = 22;
            let phaseLevel = 3;
            let mustTriggerEveryClick = false;

            if (currentCounter < 5) {
                // < 5 (4, 3, 2, 1) : À CHAQUE CLIC jusqu'à 1 restant !
                endgameTierClass = 'endgame-tier-5';
                interval = 1;
                intensity = 4.2;
                maxScramble = 999;
                maxShift = 50;
                phaseLevel = 4;
                mustTriggerEveryClick = true;
            } else if (currentCounter < 10) {
                endgameTierClass = 'endgame-tier-10';
                interval = 1; // à chaque clic
                intensity = 3.6;
                maxScramble = 600;
                maxShift = 42;
                phaseLevel = 4;
                mustTriggerEveryClick = true;
            } else if (currentCounter < 50) {
                endgameTierClass = 'endgame-tier-50';
                interval = 1; // à chaque clic
                intensity = 3.2;
                maxScramble = 350;
                maxShift = 38;
                phaseLevel = 4;
                mustTriggerEveryClick = true;
            } else if (currentCounter < 100) {
                endgameTierClass = 'endgame-tier-100';
                interval = 1;
                intensity = 2.9;
                maxScramble = 250;
                maxShift = 34;
                phaseLevel = 4;
            } else if (currentCounter < 500) {
                endgameTierClass = 'endgame-tier-500';
                interval = 2;
                intensity = 2.7;
                maxScramble = 180;
                maxShift = 32;
                phaseLevel = 4;
            } else if (currentCounter < 1000) {
                endgameTierClass = 'endgame-tier-1k';
                interval = 2;
                intensity = 2.5;
                maxScramble = 120;
                maxShift = 30;
                phaseLevel = 4;
            } else if (currentCounter < 10000) {
                endgameTierClass = 'endgame-tier-10k';
                interval = 5;
                intensity = 2.3;
                maxScramble = 85;
                maxShift = 26;
                phaseLevel = 3;
            } else {
                endgameTierClass = 'endgame-tier-50k';
                interval = 8;
                intensity = 2.0;
                maxScramble = 55;
                maxShift = 22;
                phaseLevel = 3;
            }

            // Gestion propre des classes de paliers sur document.body
            const allTierClasses = [
                'endgame-tier-50k', 'endgame-tier-10k', 'endgame-tier-1k',
                'endgame-tier-500', 'endgame-tier-100', 'endgame-tier-50',
                'endgame-tier-10', 'endgame-tier-5'
            ];
            allTierClasses.forEach(cls => {
                if (cls !== endgameTierClass) document.body.classList.remove(cls);
            });
            document.body.classList.add(endgameTierClass);

            if (currentCounter <= 1000) {
                document.body.classList.add('endgame-chaos');
                this.ensureEndgameOverlay();
            }
            document.body.classList.add(`phase-${phaseLevel}`);
            this.setPhase(phaseLevel);

            // Détection du premier franchissement de seuil
            const allThresholds = [50000, 10000, 1000, 500, 100, 50, 10, 5];
            let isFirstThresholdCrossing = false;
            for (const th of allThresholds) {
                if (currentCounter < th && this.lastCrossedThreshold >= th) {
                    this.lastCrossedThreshold = currentCounter;
                    isFirstThresholdCrossing = true;
                    break;
                }
            }

            const numStep = (typeof step === 'number' && step > 0) ? Math.min(step, 40) : 1;
            this.clicksSinceLastGlitch += numStep;

            const shouldTrigger = mustTriggerEveryClick || isFirstThresholdCrossing || (this.clicksSinceLastGlitch >= interval);

            if (shouldTrigger) {
                this.clicksSinceLastGlitch = 0;

                if (isFirstThresholdCrossing) {
                    document.body.classList.add('catastrophic-shake-screen');
                    setTimeout(() => document.body.classList.remove('catastrophic-shake-screen'), 450);
                    if (window.GlitchAudio) {
                        if (currentCounter < 50 && typeof window.GlitchAudio.playCatastrophicAlarm === 'function') {
                            window.GlitchAudio.playCatastrophicAlarm();
                        } else if (typeof window.GlitchAudio.playStaticBurst === 'function') {
                            window.GlitchAudio.playStaticBurst(0.35, 0.2);
                        }
                    }
                }

                this.effects.scramble.apply(phaseLevel, intensity, maxScramble);
                this.effects.displace.apply(intensity, phaseLevel, maxShift);
                this.effects.svgTear.apply(intensity);
                this.effects.imageGlitch.apply(intensity);
                if (Math.random() < (currentCounter < 100 ? 0.6 : 0.35)) {
                    this.effects.vanishing.apply(phaseLevel);
                }
                if (this.effects.colorInvert && (Math.random() < 0.45 || mustTriggerEveryClick)) {
                    this.effects.colorInvert.apply(intensity, phaseLevel);
                }
                this.scheduleSaveGlitchState();
            }
            return;
        } else {
            document.body.classList.remove(
                'endgame-chaos', 'endgame-tier-50k', 'endgame-tier-10k', 'endgame-tier-1k',
                'endgame-tier-500', 'endgame-tier-100', 'endgame-tier-50', 'endgame-tier-10', 'endgame-tier-5'
            );
        }

        // --- 4. À PARTIR DU 1001ème CLIC : LES GLITCHS RECOMMENCENT PAR PALIERS COURTS ---
        // Les glitchs augmentent en nombre et en intensité avec les clics, par paliers courts.
        const numStep = (typeof step === 'number' && step > 0) ? Math.min(step, 40) : 1;
        this.clicksSinceLastGlitch += numStep;

        const progress = Math.max(totalClicks, 999999 - currentCounter);
        let tier = 1;
        let intervalMin = 20;
        let intervalRange = 15;
        let intensity = 1.15;
        let maxScramble = 8;
        let maxShift = 5;
        let phaseLevel = 1;

        if (progress <= 3000) {
            // Palier 1 (1 001 à 3 000 clics)
            tier = 1;
            intervalMin = 20; intervalRange = 15; intensity = 1.15; maxScramble = 8; maxShift = 5; phaseLevel = 1;
        } else if (progress <= 10000) {
            // Palier 2 (3 001 à 10 000 clics)
            tier = 2;
            intervalMin = 16; intervalRange = 12; intensity = 1.3; maxScramble = 14; maxShift = 7; phaseLevel = 1;
        } else if (progress <= 30000) {
            // Palier 3 (10 001 à 30 000 clics)
            tier = 3;
            intervalMin = 14; intervalRange = 10; intensity = 1.45; maxScramble = 20; maxShift = 9; phaseLevel = 2;
        } else if (progress <= 75000) {
            // Palier 4 (30 001 à 75 000 clics)
            tier = 4;
            intervalMin = 12; intervalRange = 8; intensity = 1.6; maxScramble = 28; maxShift = 12; phaseLevel = 2;
        } else if (progress <= 150000) {
            // Palier 5 (75 001 à 150 000 clics)
            tier = 5;
            intervalMin = 10; intervalRange = 7; intensity = 1.75; maxScramble = 36; maxShift = 15; phaseLevel = 2;
        } else if (progress <= 300000) {
            // Palier 6 (150 001 à 300 000 clics)
            tier = 6;
            intervalMin = 8; intervalRange = 6; intensity = 1.9; maxScramble = 48; maxShift = 18; phaseLevel = 3;
        } else if (progress <= 600000) {
            // Palier 7 (300 001 à 600 000 clics)
            tier = 7;
            intervalMin = 6; intervalRange = 5; intensity = 2.05; maxScramble = 60; maxShift = 20; phaseLevel = 3;
        } else {
            // Palier 8 (600 001 clics jusqu'à 50 000 restants)
            tier = 8;
            intervalMin = 5; intervalRange = 4; intensity = 2.2; maxScramble = 75; maxShift = 24; phaseLevel = 3;
        }

        // Reprise immédiate au 1001ème clic ou déclenchement au seuil
        const isExactlyResumptionClick = (totalClicks === 1001);
        if (!isExactlyResumptionClick && this.clicksSinceLastGlitch < this.nextGlitchThreshold) {
            return;
        }

        this.clicksSinceLastGlitch = 0;
        this.nextGlitchThreshold = intervalMin + Math.floor(Math.random() * intervalRange);

        // Application des effets selon le palier court (tous les effets respectent les 4 éléments protégés)
        this.effects.scramble.apply(phaseLevel, intensity, maxScramble);
        if (tier >= 1) {
            this.effects.displace.apply(intensity, phaseLevel, maxShift);
        }
        if (tier >= 2 && Math.random() < (0.25 + tier * 0.06)) {
            this.effects.imageGlitch.apply(intensity);
        }
        if (tier >= 3 && Math.random() < (0.2 + tier * 0.07)) {
            this.effects.svgTear.apply(intensity);
        }
        if (tier >= 4 && Math.random() < (0.15 + tier * 0.05)) {
            this.effects.vanishing.apply(phaseLevel);
        }
        if (this.effects.colorInvert && (tier >= 1 && (Math.random() < (0.30 + tier * 0.06) || isExactlyResumptionClick))) {
            this.effects.colorInvert.apply(intensity, phaseLevel);
        }

        // Sauvegarde de l'état des glitchs (throttled pour garantir la fluidité du main thread)
        this.scheduleSaveGlitchState();
    }

    getStorageKey() {
        try {
            if (typeof sessionStorage !== 'undefined' && typeof localStorage !== 'undefined') {
                const raw = sessionStorage.getItem('decodex_user') || localStorage.getItem('decodex_user');
                if (raw) {
                    const user = JSON.parse(raw);
                    if (user && user.email) {
                        return `decodex_glitch_state:${encodeURIComponent(user.email.toLowerCase())}`;
                    }
                }
            }
            if (typeof window !== 'undefined' && window.UserManager && typeof window.UserManager.getCurrentUser === 'function') {
                const u = window.UserManager.getCurrentUser();
                if (u && u.email) {
                    return `decodex_glitch_state:${encodeURIComponent(u.email.toLowerCase())}`;
                }
            }
        } catch (e) {}
        return 'decodex_glitch_state';
    }

    getElementSelector(el) {
        if (!el || !((typeof Element !== 'undefined' && el instanceof Element) || (typeof el === 'object' && el.nodeType === 1))) return null;
        if (el.dataset && el.dataset.cachedSelector) {
            return el.dataset.cachedSelector;
        }
        if (el.id) {
            const idSel = '#' + (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(el.id) : el.id);
            if (el.dataset) el.dataset.cachedSelector = idSel;
            return idSel;
        }
        if (typeof document !== 'undefined' && el === document.body) return 'body';

        const href = (el.getAttribute && typeof el.getAttribute === 'function') ? el.getAttribute('href') : null;
        if (href && href !== '#' && !href.startsWith('javascript:')) {
            const sel = `${el.tagName.toLowerCase()}[href="${href}"]`;
            if (typeof document !== 'undefined' && document.querySelectorAll(sel).length === 1) {
                if (el.dataset) el.dataset.cachedSelector = sel;
                return sel;
            }
        }

        const path = [];
        let curr = el;
        while (curr && curr.nodeType === 1 && (typeof document === 'undefined' || (curr !== document.body && curr !== document.documentElement))) {
            if (curr.id) {
                path.unshift('#' + (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(curr.id) : curr.id));
                break;
            }
            let tag = curr.tagName.toLowerCase();
            const parent = curr.parentElement;
            if (parent && parent.children) {
                const siblings = Array.from(parent.children).filter(c => c.tagName && c.tagName.toLowerCase() === tag);
                if (siblings.length > 1) {
                    const index = siblings.indexOf(curr) + 1;
                    tag += `:nth-of-type(${index})`;
                }
            }
            path.unshift(tag);
            curr = parent;
        }
        const fullSel = path.join(' > ');
        if (el.dataset) el.dataset.cachedSelector = fullSel;
        return fullSel;
    }

    scheduleSaveGlitchState() {
        if (this._saveGlitchTimeout) return;
        this._saveGlitchTimeout = setTimeout(() => {
            this._saveGlitchTimeout = null;
            this.saveGlitchState();
        }, 1000);
    }

    getEffectiveGameProgress() {
        let counter = 999999;
        let firstClickDone = false;
        let totalClicks = 0;

        if (typeof window !== 'undefined' && window.GameState && window.GameState.state) {
            if (typeof window.GameState.state.counter === 'number') {
                counter = window.GameState.state.counter;
            }
            firstClickDone = !!window.GameState.state.firstClickDone;
            totalClicks = Number(window.GameState.state.totalClicks) || 0;
            if (counter < 999999) firstClickDone = true;
            return { counter, firstClickDone, totalClicks };
        }

        if (typeof localStorage !== 'undefined') {
            const userKey = this.getStorageKey();
            const uProgKey = userKey.replace('decodex_glitch_state', 'decodex_game_progress');
            const uRemKey = userKey.replace('decodex_glitch_state', 'decodex_remaining_clicks');

            const rawUProg = localStorage.getItem(uProgKey);
            if (rawUProg) {
                try {
                    const parsed = JSON.parse(rawUProg);
                    if (parsed && typeof parsed.counter === 'number') {
                        counter = parsed.counter;
                        firstClickDone = (counter < 999999) || !!parsed.firstClickDone;
                        totalClicks = Number(parsed.totalClicks) || Math.max(0, 999999 - counter);
                        return { counter, firstClickDone, totalClicks };
                    }
                } catch (e) {}
            }

            const rawURem = localStorage.getItem(uRemKey);
            if (rawURem && !isNaN(parseInt(rawURem, 10))) {
                counter = parseInt(rawURem, 10);
                firstClickDone = (counter < 999999);
                totalClicks = Math.max(0, 999999 - counter);
                return { counter, firstClickDone, totalClicks };
            }

            const rawGlobProg = localStorage.getItem('decodex_game_progress');
            if (rawGlobProg) {
                try {
                    const parsed = JSON.parse(rawGlobProg);
                    if (parsed && typeof parsed.counter === 'number') {
                        counter = parsed.counter;
                        firstClickDone = (counter < 999999) || !!parsed.firstClickDone;
                        totalClicks = Number(parsed.totalClicks) || Math.max(0, 999999 - counter);
                        return { counter, firstClickDone, totalClicks };
                    }
                } catch (e) {}
            }

            const rawGlobRem = localStorage.getItem('decodex_remaining_clicks');
            if (rawGlobRem && !isNaN(parseInt(rawGlobRem, 10))) {
                counter = parseInt(rawGlobRem, 10);
                firstClickDone = (counter < 999999);
                totalClicks = Math.max(0, 999999 - counter);
                return { counter, firstClickDone, totalClicks };
            }
        }

        return { counter, firstClickDone, totalClicks };
    }

    saveGlitchState() {
        if (this._saveGlitchTimeout) {
            clearTimeout(this._saveGlitchTimeout);
            this._saveGlitchTimeout = null;
        }
        if (typeof document === 'undefined' || typeof localStorage === 'undefined') return;

        try {
            const { counter, firstClickDone } = this.getEffectiveGameProgress();
            if (counter >= 999999 && !firstClickDone) {
                return;
            }

            const corruptedElements = [];
            const rawCorrupted = document.querySelectorAll('.permanently-corrupted, [data-is-corrupted="true"]');
            rawCorrupted.forEach(el => {
                if (isProtectedElement(el)) return;
                const sel = this.getElementSelector(el);
                if (!sel) return;
                corruptedElements.push({
                    selector: sel,
                    originalText: el.dataset.originalText || '',
                    corruptedText: el.textContent || ''
                });
            });

            const displacedElements = [];
            const rawDisplaced = document.querySelectorAll('.permanently-displaced');
            rawDisplaced.forEach(el => {
                if (isProtectedElement(el)) return;
                const sel = this.getElementSelector(el);
                if (!sel) return;
                displacedElements.push({
                    selector: sel,
                    shiftX: el.dataset.shiftX || '0',
                    shiftY: el.dataset.shiftY || '0',
                    shiftRot: el.dataset.shiftRot || '0',
                    transform: el.style.transform || ''
                });
            });

            const vanishedElements = [];
            const rawVanished = document.querySelectorAll('[data-vanished="true"]');
            rawVanished.forEach(el => {
                if (isProtectedElement(el)) return;
                const sel = this.getElementSelector(el);
                if (!sel) return;
                vanishedElements.push({
                    selector: sel
                });
            });

            const svgTornElements = [];
            const rawTorn = document.querySelectorAll('.svg-torn, .svg-torn-heavy');
            rawTorn.forEach(el => {
                if (isProtectedElement(el)) return;
                const sel = this.getElementSelector(el);
                if (!sel) return;
                svgTornElements.push({
                    selector: sel,
                    tornClass: el.classList.contains('svg-torn-heavy') ? 'svg-torn-heavy' : 'svg-torn'
                });
            });

            const invertedElements = [];
            const rawInverted = document.querySelectorAll('.permanently-inverted');
            rawInverted.forEach(el => {
                if (isProtectedElement(el)) return;
                const sel = this.getElementSelector(el);
                if (!sel) return;
                invertedElements.push({
                    selector: sel
                });
            });

            // GARANTIE ANTI-EFFACEMENT : Ne jamais écraser une sauvegarde riche par du vide lors d'un cycle de chargement
            const userKey = this.getStorageKey();
            if (corruptedElements.length === 0 && displacedElements.length === 0 && vanishedElements.length === 0 && svgTornElements.length === 0 && invertedElements.length === 0) {
                const existing = localStorage.getItem(userKey) || localStorage.getItem('decodex_glitch_state');
                if (existing) {
                    try {
                        const parsed = JSON.parse(existing);
                        if (parsed && (
                            (Array.isArray(parsed.corruptedElements) && parsed.corruptedElements.length > 0) ||
                            (Array.isArray(parsed.displacedElements) && parsed.displacedElements.length > 0) ||
                            (Array.isArray(parsed.vanishedElements) && parsed.vanishedElements.length > 0) ||
                            (Array.isArray(parsed.invertedElements) && parsed.invertedElements.length > 0)
                        )) {
                            return; // Conserver l'état existant dans le stockage
                        }
                    } catch (e) {}
                }
            }

            const state = {
                version: 1,
                savedAt: Date.now(),
                phase: this.getEffectivePhase(),
                endgameChaos: document.body.classList.contains('endgame-chaos'),
                ambientRift: document.body.classList.contains('ambient-dark-red-rift'),
                clicksSinceLastGlitch: this.clicksSinceLastGlitch,
                nextGlitchThreshold: this.nextGlitchThreshold,
                corruptedElements,
                displacedElements,
                vanishedElements,
                svgTornElements,
                invertedElements
            };

            const serialized = JSON.stringify(state);
            localStorage.setItem(userKey, serialized);
            localStorage.setItem('decodex_glitch_state', serialized);
        } catch (e) {
            console.warn('[GlitchDirector] Échec de la sauvegarde de l’état des glitchs:', e);
        }
    }

    restoreGlitchState() {
        if (typeof document === 'undefined' || typeof localStorage === 'undefined') return false;

        try {
            const { counter, firstClickDone } = this.getEffectiveGameProgress();

            // Si le jeu est totalement intact (999 999 clics et aucun 1er clic), ne rien restaurer
            if (counter >= 999999 && !firstClickDone) {
                return false;
            }

            const userKey = this.getStorageKey();
            let raw = localStorage.getItem(userKey) || localStorage.getItem('decodex_glitch_state');
            if (!raw) {
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith('decodex_glitch_state')) {
                        const val = localStorage.getItem(k);
                        if (val) { raw = val; break; }
                    }
                }
            }

            if (raw) {
                const state = JSON.parse(raw);
                if (state) {
                    // 1. Restauration des classes d'ambiance, de paliers et de phase du body
                    if (state.endgameChaos || (counter <= 1000 && counter > 0)) {
                        document.body.classList.add('endgame-chaos');
                        this.ensureEndgameOverlay();
                    }
                    if (state.ambientRift) {
                        document.body.classList.add('ambient-dark-red-rift');
                    }

                    // Restauration dynamique du palier endgame selon le compteur
                    if (counter < 5 && counter > 0) {
                        document.body.classList.add('endgame-tier-5', 'endgame-chaos');
                    } else if (counter < 10) {
                        document.body.classList.add('endgame-tier-10', 'endgame-chaos');
                    } else if (counter < 50) {
                        document.body.classList.add('endgame-tier-50', 'endgame-chaos');
                    } else if (counter < 100) {
                        document.body.classList.add('endgame-tier-100', 'endgame-chaos');
                    } else if (counter < 500) {
                        document.body.classList.add('endgame-tier-500', 'endgame-chaos');
                    } else if (counter < 1000) {
                        document.body.classList.add('endgame-tier-1k', 'endgame-chaos');
                    } else if (counter < 10000) {
                        document.body.classList.add('endgame-tier-10k');
                    } else if (counter < 50000) {
                        document.body.classList.add('endgame-tier-50k');
                    }

                    if (state.phase && state.phase > 0) {
                        this.setPhase(state.phase);
                        document.body.classList.add(`phase-${state.phase}`);
                    }
                    if (typeof state.clicksSinceLastGlitch === 'number') {
                        this.clicksSinceLastGlitch = state.clicksSinceLastGlitch;
                    }
                    if (typeof state.nextGlitchThreshold === 'number') {
                        this.nextGlitchThreshold = state.nextGlitchThreshold;
                    }

                    // 2. Restauration des textes corrompus
                    if (Array.isArray(state.corruptedElements)) {
                        state.corruptedElements.forEach(item => {
                            let target = null;
                            if (item.selector) {
                                try {
                                    target = document.querySelector(item.selector);
                                } catch (e) {}
                            }
                            if (!target && item.originalText) {
                                const candidates = document.querySelectorAll(
                                    '.nav-section-title, .stat-label, .rendu-title, .ranking-name, .section-header h2, .nav-item, [data-glitch]'
                                );
                                for (const c of candidates) {
                                    if (isProtectedElement(c)) continue;
                                    if (c.textContent.trim() === item.originalText.trim() || c.dataset.originalText === item.originalText) {
                                        target = c;
                                        break;
                                    }
                                }
                            }

                            if (target && !isProtectedElement(target)) {
                                target.dataset.originalText = item.originalText;
                                target.dataset.isCorrupted = 'true';
                                target.classList.add('permanently-corrupted');
                                target.textContent = item.corruptedText;
                            }
                        });
                    }

                    // 3. Restauration des déplacements
                    if (Array.isArray(state.displacedElements)) {
                        state.displacedElements.forEach(item => {
                            let target = null;
                            if (item.selector) {
                                try {
                                    target = document.querySelector(item.selector);
                                } catch (e) {}
                            }
                            if (!target && !isProtectedElement(target)) {
                                target = document.querySelector('.stat-card:not(.permanently-displaced), .ranking-widget');
                            }
                            if (target && !isProtectedElement(target)) {
                                target.dataset.shiftX = item.shiftX;
                                target.dataset.shiftY = item.shiftY;
                                target.dataset.shiftRot = item.shiftRot;
                                target.style.transform = item.transform || `translate(${item.shiftX}px, ${item.shiftY}px) rotate(${item.shiftRot}deg)`;
                                target.style.transition = 'transform 0.4s ease';
                                target.classList.add('permanently-displaced');
                            }
                        });
                    }

                    // 4. Restauration des éléments disparus (vanished)
                    if (Array.isArray(state.vanishedElements)) {
                        state.vanishedElements.forEach(item => {
                            let target = null;
                            if (item.selector) {
                                try {
                                    target = document.querySelector(item.selector);
                                } catch (e) {}
                            }
                            if (target && !isProtectedElement(target)) {
                                target.dataset.vanished = 'true';
                                target.style.opacity = '0';
                                target.style.visibility = 'hidden';
                                target.style.display = 'none';
                            }
                        });
                    }

                    // 5. Restauration des déchirures SVG
                    if (Array.isArray(state.svgTornElements)) {
                        state.svgTornElements.forEach(item => {
                            let target = null;
                            if (item.selector) {
                                try {
                                    target = document.querySelector(item.selector);
                                } catch (e) {}
                            }
                            if (target && !isProtectedElement(target)) {
                                target.classList.add(item.tornClass || 'svg-torn');
                                if (this.effects.svgTear) this.effects.svgTear.injectSvgDefs();
                            }
                        });
                    }

                    // 6. Restauration des inversions de couleurs permanentes (Règle Melvin)
                    if (Array.isArray(state.invertedElements)) {
                        state.invertedElements.forEach(item => {
                            let target = null;
                            if (item.selector) {
                                try {
                                    target = document.querySelector(item.selector);
                                } catch (e) {}
                            }
                            if (target && !isProtectedElement(target)) {
                                target.classList.add('permanently-inverted');
                            }
                        });
                    }
                }
            }

            // RÈGLE SOUVERAINE MELVIN : Les glitchs ne doivent pas revenir à zéro.
            // L'intensité et la quantité de bugs doivent strictement correspondre à la progression actuelle.
            this.ensureGlitchIntensity(counter);

            return true;
        } catch (e) {
            console.warn('[GlitchDirector] Échec de la restauration de l’état des glitchs:', e);
            return false;
        }
    }

    ensureEndgameOverlay() {
        if (typeof document === 'undefined') return;
        let overlay = document.getElementById('endgame-fullscreen-red-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'endgame-fullscreen-red-overlay';
            overlay.className = 'endgame-fullscreen-red-overlay';
            overlay.setAttribute('aria-hidden', 'true');
            if (document.body && document.body.firstChild) {
                document.body.insertBefore(overlay, document.body.firstChild);
            } else if (document.body) {
                document.body.appendChild(overlay);
            }
        }
        // Couverture rouge intégrale à 100% sur l'ensemble de la page (Règle Melvin)
        if (document.documentElement && document.body) {
            const tiers = ['endgame-chaos', 'endgame-tier-1k', 'endgame-tier-500', 'endgame-tier-100', 'endgame-tier-50', 'endgame-tier-10', 'endgame-tier-5'];
            tiers.forEach(cls => {
                if (document.body.classList.contains(cls)) {
                    document.documentElement.classList.add(cls);
                }
            });
        }
    }

    ensureGlitchIntensity(counter) {
        if (typeof document === 'undefined' || counter >= 999999) return;

        // Déterminer la phase et le volume cible selon le compteur restant
        let targetPhase = 0;
        let minCorrupted = 1;
        let minDisplaced = 1;
        let minVanished = 0;

        if (counter > 998998) {
            // Clic 1 à 1000 : Bug inaugural (1 texte corrompu, 1 bloc déplacé)
            targetPhase = 0;
            minCorrupted = 1;
            minDisplaced = 1;
        } else if (counter > 600000) {
            // Phase 1 (1001+ clics)
            targetPhase = 1;
            minCorrupted = 2;
            minDisplaced = 1;
        } else if (counter > 200000) {
            // Phase 2
            targetPhase = 2;
            minCorrupted = 4;
            minDisplaced = 2;
        } else if (counter > 1000) {
            // Phase 3
            targetPhase = 3;
            minCorrupted = 8;
            minDisplaced = 3;
            minVanished = 1;
        } else {
            // Phase 4 (Endgame Chaos, <= 1000 clics)
            targetPhase = 4;
            minCorrupted = 12;
            minDisplaced = 4;
            minVanished = 2;
        }

        // 1. Bug inaugural sur la carte parrainage
        const cardParrainage = document.getElementById('card-parrainage');
        if (cardParrainage) cardParrainage.classList.add('card-permanently-bugged');

        // 2. Incident banner (s'affiche et bugue avec le reste de l'interface - Règle Melvin)
        const incidentBanner = document.getElementById('system-incident-banner');
        if (incidentBanner) {
            incidentBanner.classList.remove('hidden');
            if (targetPhase >= 1) {
                incidentBanner.classList.add('banner-glitching');
            }
            if (targetPhase >= 3) {
                incidentBanner.classList.add('card-permanently-bugged');
            }
        }

        // Appliquer la phase au body
        document.body.classList.add(`phase-${targetPhase}`);
        this.setPhase(targetPhase);

        if (counter <= 1000 && counter > 0) {
            document.body.classList.add('endgame-chaos');
            this.ensureEndgameOverlay();
        }

        // Appliquer le palier endgame
        if (counter < 5 && counter > 0) {
            document.body.classList.add('endgame-tier-5', 'endgame-chaos');
            this.ensureEndgameOverlay();
        } else if (counter < 10) {
            document.body.classList.add('endgame-tier-10', 'endgame-chaos');
            this.ensureEndgameOverlay();
        } else if (counter < 50) {
            document.body.classList.add('endgame-tier-50', 'endgame-chaos');
            this.ensureEndgameOverlay();
        } else if (counter < 100) {
            document.body.classList.add('endgame-tier-100', 'endgame-chaos');
            this.ensureEndgameOverlay();
        } else if (counter < 500) {
            document.body.classList.add('endgame-tier-500', 'endgame-chaos');
            this.ensureEndgameOverlay();
        } else if (counter < 1000) {
            document.body.classList.add('endgame-tier-1k', 'endgame-chaos');
            this.ensureEndgameOverlay();
        } else if (counter < 10000) {
            document.body.classList.add('endgame-tier-10k');
        } else if (counter < 50000) {
            document.body.classList.add('endgame-tier-50k');
        }

        // Vérifier le compte d'éléments corrompus actuels sur le DOM
        const curCorrupted = document.querySelectorAll('.permanently-corrupted').length;
        if (curCorrupted < minCorrupted && this.effects && this.effects.scramble) {
            const needed = minCorrupted - curCorrupted;
            for (let i = 0; i < needed; i++) {
                const rawUncorrupted = document.querySelectorAll(
                    '.nav-section-title:not(.permanently-corrupted), ' +
                    '.stat-label:not(.permanently-corrupted), ' +
                    '.rendu-title:not(.permanently-corrupted), ' +
                    '.ranking-name:not(.permanently-corrupted), ' +
                    '.section-header h2:not(.permanently-corrupted), ' +
                    '.nav-item:not(.active):not(.permanently-corrupted), ' +
                    '.incident-text:not(.permanently-corrupted), ' +
                    '.incident-tag:not(.permanently-corrupted), ' +
                    '#incident-banner-text:not(.permanently-corrupted), ' +
                    '#incident-banner-tag:not(.permanently-corrupted), ' +
                    '[data-glitch]:not(.permanently-corrupted)'
                );
                const validTargets = Array.from(rawUncorrupted).filter(el => !isProtectedElement(el));
                if (validTargets.length === 0) break;
                this.effects.scramble.apply(targetPhase, 1.2, minCorrupted, true, validTargets[0]);
            }
        }

        // Vérifier le compte d'éléments déplacés actuels sur le DOM
        const curDisplaced = document.querySelectorAll('.permanently-displaced').length;
        if (curDisplaced < minDisplaced && this.effects && this.effects.displace) {
            const needed = minDisplaced - curDisplaced;
            for (let i = 0; i < needed; i++) {
                const rawUndisplaced = document.querySelectorAll(
                    '.stat-card:not(.permanently-displaced), .system-incident-banner:not(.permanently-displaced), #system-incident-banner:not(.permanently-displaced), .rendu-card:not(.permanently-displaced), .ranking-widget:not(.permanently-displaced)'
                );
                const validTargets = Array.from(rawUndisplaced).filter(el => !isProtectedElement(el));
                if (validTargets.length === 0) break;
                this.effects.displace.apply(1.2, targetPhase, 8, validTargets[0]);
            }
        }

        // Vérifier les éléments disparus si phase 3 ou 4
        const curVanished = document.querySelectorAll('[data-vanished="true"]').length;
        if (curVanished < minVanished && this.effects && this.effects.vanishing) {
            const needed = minVanished - curVanished;
            for (let i = 0; i < needed; i++) {
                const rawCandidates = document.querySelectorAll(
                    '.rendu-card:not([data-vanished="true"]), .schedule-block:not([data-vanished="true"]), .stat-card:not([data-vanished="true"]), .nav-item:not(.active):not([data-vanished="true"])'
                );
                const validTargets = Array.from(rawCandidates).filter(el => !isProtectedElement(el) && el.dataset.vanished !== 'true');
                if (validTargets.length === 0) break;
                this.effects.vanishing.apply(targetPhase, true, validTargets[0]);
            }
        }

        // Vérifier le compte d'éléments aux couleurs inversées sur le DOM (Règle Melvin)
        if (targetPhase >= 1 && this.effects && this.effects.colorInvert) {
            const minInverted = Math.min(targetPhase, 3);
            const curInverted = document.querySelectorAll('.permanently-inverted').length;
            if (curInverted < minInverted) {
                const needed = minInverted - curInverted;
                for (let i = 0; i < needed; i++) {
                    this.effects.colorInvert.apply(1.2, targetPhase, true);
                }
            }
        }

        if (targetPhase >= 3 && this.effects && this.effects.noise) {
            this.effects.noise.apply();
        }

        // Sauvegarder l'état enrichi
        this.saveGlitchState();
    }

    clearGlitchState(cleanDom = true) {
        try {
            if (typeof localStorage !== 'undefined') {
                const userKey = this.getStorageKey();
                localStorage.removeItem(userKey);
                localStorage.removeItem('decodex_glitch_state');
            }
        } catch (e) {}

        if (cleanDom && typeof document !== 'undefined') {
            document.querySelectorAll('.permanently-corrupted').forEach(el => {
                if (el.dataset.originalText) el.textContent = el.dataset.originalText;
                el.classList.remove('permanently-corrupted');
                delete el.dataset.isCorrupted;
                delete el.dataset.originalText;
            });
            document.querySelectorAll('.permanently-displaced').forEach(el => {
                el.style.transform = '';
                el.classList.remove('permanently-displaced');
                delete el.dataset.shiftX;
                delete el.dataset.shiftY;
                delete el.dataset.shiftRot;
            });
            document.querySelectorAll('[data-vanished="true"]').forEach(el => {
                delete el.dataset.vanished;
                el.style.opacity = '';
                el.style.visibility = '';
                el.style.display = '';
            });
            document.querySelectorAll('.svg-torn, .svg-torn-heavy').forEach(el => {
                el.classList.remove('svg-torn', 'svg-torn-heavy');
            });
            document.querySelectorAll('.permanently-inverted, .color-invert-glitch, .color-invert-flash').forEach(el => {
                el.classList.remove('permanently-inverted', 'color-invert-glitch', 'color-invert-flash');
            });
            document.querySelectorAll('.system-incident-banner').forEach(el => {
                el.classList.remove('banner-glitching', 'card-permanently-bugged');
            });
            const endgameOverlay = document.getElementById('endgame-fullscreen-red-overlay');
            if (endgameOverlay) endgameOverlay.remove();
            const endgameClasses = [
                'endgame-chaos', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'ambient-dark-red-rift',
                'endgame-tier-50k', 'endgame-tier-10k', 'endgame-tier-1k', 'endgame-tier-500',
                'endgame-tier-100', 'endgame-tier-50', 'endgame-tier-10', 'endgame-tier-5', 'catastrophic-active'
            ];
            if (document.body) {
                document.body.classList.remove(...endgameClasses);
            }
            if (document.documentElement) {
                document.documentElement.classList.remove(...endgameClasses);
            }
        }

        this.clicksSinceLastGlitch = 0;
        this.phase = 0;
        this.lastCrossedThreshold = 999999;
    }

    tick() {
        // RÈGLE MELVIN : Le temps qui passe n'a STRICTEMENT AUCUN impact sur les glitchs.
        // Seuls les clics de l'utilisateur provoquent des glitchs.
        // Aucun traitement périodique basé sur le temps n'est exécuté.
    }

    start() {
        // Restauration immédiate des glitchs sauvegardés dès le chargement du DOM
        this.restoreGlitchState();
        if (typeof setTimeout !== 'undefined') {
            setTimeout(() => this.restoreGlitchState(), 120);
        }

        if (window.GameState && window.GameState.eventBus) {
            window.GameState.eventBus.on('game:phase_change', ({ next }) => {
                this.setPhase(next);
                this.saveGlitchState();
            });
            window.GameState.eventBus.on('game:click', (data) => {
                this.onUserClick(data ? data.step : 1);
            });
        }

        document.addEventListener('click', () => {
            if (!window.GameState || !window.GameState.eventBus) {
                this.onUserClick(1);
            }
        }, { passive: true });

        // RÈGLE SOUVERAINE MELVIN : ZÉRO timer périodique. Le temps ne produit AUCUN glitch !
        if (this.loopTimer) {
            clearInterval(this.loopTimer);
            this.loopTimer = null;
        }
    }
}

const glitchDirectorInstance = new GlitchDirector();

const GlitchController = {
    init: () => glitchDirectorInstance.start(),
    director: glitchDirectorInstance,
    saveState: () => glitchDirectorInstance.saveGlitchState(),
    restoreState: () => glitchDirectorInstance.restoreGlitchState(),
    clearState: (cleanDom) => glitchDirectorInstance.clearGlitchState(cleanDom)
};

if (typeof window !== 'undefined') {
    window.GlitchDirector = glitchDirectorInstance;
    window.GlitchController = GlitchController;
}

if (typeof window !== 'undefined') {
    // Sauvegarde automatique lorsque l'utilisateur quitte ou ferme la page
    window.addEventListener('beforeunload', () => {
        if (glitchDirectorInstance && typeof glitchDirectorInstance.saveGlitchState === 'function') {
            glitchDirectorInstance.saveGlitchState();
        }
    });
    window.addEventListener('pagehide', () => {
        if (glitchDirectorInstance && typeof glitchDirectorInstance.saveGlitchState === 'function') {
            glitchDirectorInstance.saveGlitchState();
        }
    });
}

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        GlitchController.init();
        if (window.GlitchAudio && typeof window.GlitchAudio.updateBgmUi === 'function') {
            window.GlitchAudio.updateBgmUi();
        }
    });

    // Clic sur le bouton de bascule son (Coupe ou réactive TOUS les sons du jeu)
    document.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('#btn-music-toggle, .btn-music-toggle');
        if (toggleBtn) {
            e.preventDefault();
            e.stopPropagation();
            if (window.GlitchAudio && typeof window.GlitchAudio.toggleSound === 'function') {
                const active = window.GlitchAudio.toggleSound();
                if (window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
                    window.NotificationFactory.showToast(active ? '🔊 Son réactivé' : '🔇 Tous les sons sont coupés');
                }
            } else if (window.GlitchAudio && typeof window.GlitchAudio.toggleMusic === 'function') {
                const active = window.GlitchAudio.toggleMusic();
                if (window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
                    window.NotificationFactory.showToast(active ? '🔊 Son réactivé' : '🔇 Tous les sons sont coupés');
                }
            }
        }
    });

    // Raccourci clavier 'M' pour couper/activer TOUS les sons du jeu
    document.addEventListener('keydown', (e) => {
        if ((e.key === 'm' || e.key === 'M') && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
            if (window.GlitchAudio && typeof window.GlitchAudio.toggleSound === 'function') {
                const active = window.GlitchAudio.toggleSound();
                if (window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
                    window.NotificationFactory.showToast(active ? '🔊 Son réactivé' : '🔇 Tous les sons sont coupés');
                }
            } else if (window.GlitchAudio && typeof window.GlitchAudio.toggleMusic === 'function') {
                const active = window.GlitchAudio.toggleMusic();
                if (window.NotificationFactory && typeof window.NotificationFactory.showToast === 'function') {
                    window.NotificationFactory.showToast(active ? '🔊 Son réactivé' : '🔇 Tous les sons sont coupés');
                }
            }
        }
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        isProtectedElement,
        ColorInvertGlitchEffect,
        GlitchDirector,
        GlitchController,
        glitchDirectorInstance
    };
}
