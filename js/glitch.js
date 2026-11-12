'use strict';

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

    scramble(element, originalText) {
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
                element.textContent = originalText;
            }
            iterations += 0.5;
        }, 30);
    }

    apply() {
        const targets = document.querySelectorAll(
            '.nav-section-title, .stat-label, .rendu-title, .ranking-name, .section-header h2, .sidebar-logo, [data-glitch]'
        );
        if (!targets.length) return;
        const target = targets[Math.floor(Math.random() * targets.length)];
        const original = target.dataset.originalText || target.textContent;
        target.dataset.originalText = original;
        this.scramble(target, original);
    }
}

class ElementDisplaceEffect extends BaseGlitchEffect {
    apply() {
        const elements = document.querySelectorAll('.stat-card, .content-section, .calendar-widget, .ranking-widget, .nav-item');
        elements.forEach(el => {
            if (Math.random() < 0.45) {
                const rx = (Math.random() - 0.5) * 26;
                const ry = (Math.random() - 0.5) * 26;
                const rot = (Math.random() - 0.5) * 8;
                el.style.transform = `translate(${rx}px, ${ry}px) rotate(${rot}deg)`;
                el.style.transition = 'transform 0.3s ease';
            }
        });
    }
}

class ElementVanishingEffect extends BaseGlitchEffect {
    apply() {
        const candidates = document.querySelectorAll(
            '.rendu-card, .schedule-block, .ranking-item, .stat-card:not(.clicks-card):not(.parrainage-card), .nav-item:not(.active)'
        );
        const visible = Array.from(candidates).filter(
            el => el.style.visibility !== 'hidden' && el.style.display !== 'none'
        );
        if (visible.length > 2) {
            const chosen = visible[Math.floor(Math.random() * visible.length)];
            chosen.style.transition = 'opacity 0.5s, transform 0.5s';
            chosen.style.opacity = '0';
            chosen.style.transform = 'translateY(15px) scale(0.95)';
            setTimeout(() => {
                chosen.style.visibility = 'hidden';
            }, 500);
        }
    }
}

class CanvasNoiseEffect extends BaseGlitchEffect {
    constructor() {
        super();
        this.canvas = null;
        this.ctx = null;
        this.animFrame = null;
    }

    init() {
        if (this.canvas) return;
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
        this.ctx = this.canvas.getContext('2d');

        const resize = () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resize);
        resize();

        const renderNoise = () => {
            if (!this.ctx) return;
            const w = this.canvas.width;
            const h = this.canvas.height;
            this.ctx.clearRect(0, 0, w, h);

            if (document.body.classList.contains('phase-3') || document.body.classList.contains('phase-4')) {
                const lines = document.body.classList.contains('phase-4') ? 35 : 8;
                for (let i = 0; i < lines; i++) {
                    const y = Math.random() * h;
                    const lh = Math.random() * 8 + 2;
                    this.ctx.fillStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.random() * 0.25})`;
                    this.ctx.fillRect(0, y, w, lh);
                }

                if (document.body.classList.contains('phase-4')) {
                    const imgData = this.ctx.createImageData(w, 20);
                    const buffer = new Uint32Array(imgData.data.buffer);
                    for (let j = 0; j < buffer.length; j++) {
                        if (Math.random() < 0.08) buffer[j] = 0xffffffff;
                    }
                    this.ctx.putImageData(imgData, 0, Math.floor(Math.random() * h));
                }
            }
            this.animFrame = requestAnimationFrame(renderNoise);
        };
        renderNoise();
    }

    apply() {
        this.init();
    }
}

class GlitchDirector {
    constructor() {
        this.effects = {
            scramble: new TextScrambleEffect(),
            displace: new ElementDisplaceEffect(),
            vanishing: new ElementVanishingEffect(),
            noise: new CanvasNoiseEffect(),
        };
        this.phase = 0;
        this.loopTimer = null;
    }

    setPhase(phase) {
        this.phase = phase;
        if (phase >= 3) {
            this.effects.noise.apply();
        }
    }

    tick() {
        if (this.phase === 1) {
            if (Math.random() < 0.35) this.effects.scramble.apply();
        } else if (this.phase === 2) {
            if (Math.random() < 0.6) this.effects.scramble.apply();
            if (Math.random() < 0.2) this.effects.vanishing.apply();
        } else if (this.phase === 3) {
            if (Math.random() < 0.8) this.effects.scramble.apply();
            if (Math.random() < 0.35) this.effects.vanishing.apply();
            if (Math.random() < 0.45) this.effects.displace.apply();
        } else if (this.phase >= 4) {
            this.effects.scramble.apply();
            if (Math.random() < 0.5) this.effects.vanishing.apply();
            this.effects.displace.apply();
        }
    }

    start() {
        if (window.GameState && window.GameState.eventBus) {
            window.GameState.eventBus.on('game:phase_change', ({ next }) => {
                this.setPhase(next);
            });
        }
        this.loopTimer = setInterval(() => this.tick(), 1800);
    }
}

const glitchDirectorInstance = new GlitchDirector();

const GlitchController = {
    init: () => glitchDirectorInstance.start(),
    director: glitchDirectorInstance
};

window.GlitchController = GlitchController;

document.addEventListener('DOMContentLoaded', () => GlitchController.init());
