// Gestion de la card "Clics restants" avec verrouillage de maintien
(function initClicksCounter() {
    const STORAGE_KEY = 'decodex_remaining_clicks';
    const INITIAL_CLICKS = 999999;

    let storedValue = localStorage.getItem(STORAGE_KEY);
    let remainingClicks = storedValue !== null ? parseInt(storedValue, 10) : INITIAL_CLICKS;

    if (isNaN(remainingClicks) || remainingClicks < 0) {
        remainingClicks = INITIAL_CLICKS;
    }

    const clicksDisplay = document.getElementById('clicks-count');

    function updateDisplay() {
        if (!clicksDisplay) return;
        clicksDisplay.textContent = remainingClicks;
    }

    let isPointerPressed = false;
    let isKeyPressed = false;
    let lastActionTime = 0;

    function decrement() {
        const now = Date.now();
        if (now - lastActionTime < 150) return; // Anti-rebond & multi-touch debounce
        lastActionTime = now;

        if (remainingClicks > 0) {
            remainingClicks--;
            localStorage.setItem(STORAGE_KEY, remainingClicks);
            updateDisplay();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => updateDisplay());
    } else {
        updateDisplay();
    }

    // Gestion trackpad & souris : décrémente de -1 dès l'appui, puis se verrouille
    window.addEventListener('pointerdown', (e) => {
        if (isPointerPressed) return;
        isPointerPressed = true;
        decrement();
    }, true);

    window.addEventListener('pointerup', () => {
        isPointerPressed = false;
    }, true);

    window.addEventListener('pointercancel', () => {
        isPointerPressed = false;
    }, true);

    window.addEventListener('mouseup', () => {
        isPointerPressed = false;
    }, true);

    // Détection de la barre d'espace avec verrou de maintien
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
            const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            if (tag !== 'input' && tag !== 'textarea') {
                e.preventDefault();
            }
            if (e.repeat || isKeyPressed) return;
            isKeyPressed = true;
            decrement();
        }
    }, true);

    window.addEventListener('keyup', (e) => {
        if (e.code === 'Space' || e.key === ' ' || e.keyCode === 32) {
            isKeyPressed = false;
        }
    }, true);
})();
