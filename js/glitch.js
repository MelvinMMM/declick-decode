'use strict';

const GlitchController = (() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    let glitchInterval = null;
    let canvas = null;
    let ctx = null;
    let animFrame = null;

    function randomChar() {
        return chars[Math.floor(Math.random() * chars.length)];
    }

    function scrambleText(element, originalText) {
        let iterations = 0;
        const interval = setInterval(() => {
            element.textContent = originalText
                .split('')
                .map((char, index) => {
                    if (index < iterations || char === ' ') return char;
                    return randomChar();
                })
                .join('');
            if (iterations >= originalText.length) {
                clearInterval(interval);
                element.textContent = originalText;
            }
            iterations += 1 / 2;
        }, 30);
    }

    function triggerRandomScramble() {
        const targets = document.querySelectorAll(
            '.nav-section-title, .stat-label, .rendu-title, .ranking-name, .section-header h2, .sidebar-logo, [data-glitch]'
        );
        if (!targets.length) return;
        const target = targets[Math.floor(Math.random() * targets.length)];
        const original = target.dataset.originalText || target.textContent;
        target.dataset.originalText = original;
        scrambleText(target, original);
    }

    function hideRandomElement() {
        const candidates = document.querySelectorAll(
            '.rendu-card, .ranking-item, .stat-card:not(.clicks-card), .nav-item:not(.active)'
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

    function displaceElements() {
        const elements = document.querySelectorAll('.stat-card, .content-section, .ranking-widget, .nav-item');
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

    function initCanvasDestruction() {
        if (canvas) return;
        canvas = document.createElement('canvas');
        canvas.id = 'glitch-canvas';
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '99990';
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        function renderNoise() {
            if (!ctx) return;
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            if (document.body.classList.contains('phase-3') || document.body.classList.contains('phase-4')) {
                const lines = document.body.classList.contains('phase-4') ? 35 : 8;
                for (let i = 0; i < lines; i++) {
                    const y = Math.random() * h;
                    const lh = Math.random() * 8 + 2;
                    ctx.fillStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.random() * 0.25})`;
                    ctx.fillRect(0, y, w, lh);
                }

                if (document.body.classList.contains('phase-4')) {
                    const imgData = ctx.createImageData(w, 20);
                    const buffer = new Uint32Array(imgData.data.buffer);
                    for (let j = 0; j < buffer.length; j++) {
                        if (Math.random() < 0.08) {
                            buffer[j] = 0xffffffff;
                        }
                    }
                    ctx.putImageData(imgData, 0, Math.floor(Math.random() * h));
                }
            }
            animFrame = requestAnimationFrame(renderNoise);
        }
        renderNoise();
    }

    function tick() {
        const body = document.body;
        if (body.classList.contains('phase-1')) {
            if (Math.random() < 0.35) triggerRandomScramble();
        } else if (body.classList.contains('phase-2')) {
            if (Math.random() < 0.6) triggerRandomScramble();
            if (Math.random() < 0.2) hideRandomElement();
        } else if (body.classList.contains('phase-3')) {
            if (Math.random() < 0.8) triggerRandomScramble();
            if (Math.random() < 0.35) hideRandomElement();
            if (Math.random() < 0.45) displaceElements();
            initCanvasDestruction();
        } else if (body.classList.contains('phase-4')) {
            triggerRandomScramble();
            if (Math.random() < 0.5) hideRandomElement();
            displaceElements();
            initCanvasDestruction();
        }
    }

    function init() {
        glitchInterval = setInterval(tick, 1800);
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => GlitchController.init());
